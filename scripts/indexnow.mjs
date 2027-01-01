#!/usr/bin/env node
/**
 * Meldet geänderte Seiten an IndexNow (Bing, Yandex, Seznam, Naver …). Der
 * Bing-Index speist auch DuckDuckGo, Ecosia und Copilot. Google nimmt nicht teil.
 *
 *   node scripts/indexnow.mjs [Datei mit dem zuletzt gemeldeten Stand]
 *
 * Läuft nach dem Deploy. Bildet je Sitemap-Seite einen Hash über Title,
 * Description und den Text in <main> und vergleicht ihn mit dem zuletzt
 * gemeldeten Stand. So werden nur Seiten gemeldet, deren Inhalt sich wirklich
 * geändert hat, nicht bei jedem täglichen Neubau alle. Der Stand liegt im
 * GitHub-Actions-Cache (daily-rebuild.yml) und nicht auf der Website: Cloudflare
 * baut bei jedem Push auch selbst und würde ihn dort überschreiben. Ohne Stand
 * (erster Lauf, Cache abgelaufen) wird er nur angelegt und nichts gemeldet; alle
 * Seiten wurden am 01.01.2027 einmal gemeldet.
 *
 * Der Schlüssel ist laut Protokoll öffentlich: Er liegt als /<KEY>.txt auf der
 * Website und belegt nur, dass die Meldung vom Betreiber kommt.
 * https://www.indexnow.org/documentation
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const KEY = '03aa2b77b46efd9180a183d13da07aeb';
const SITE = 'https://boatpass.de';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const STATE_FILE = fileURLToPath(new URL('../.indexnow/state.json', import.meta.url));

/** Nur was Suchmaschinen als Inhalt lesen: gehashte Asset-Namen und Markup zählen nicht. */
export function contentHash(html) {
  const pick = (re) => html.match(re)?.[1] ?? '';
  const main = pick(/<main\b[^>]*>([^]*?)<\/main>/)
    .replace(/<(script|style|svg)\b[^]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const text = [pick(/<title>([^]*?)<\/title>/), pick(/<meta name="description" content="([^"]*)"/), main]
    .join('\n').replace(/\s+/g, ' ');
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

/** Neue, geänderte und entfernte Pfade. */
export function changedPaths(before, after) {
  return [
    ...Object.keys(after).filter((p) => before[p] !== after[p]),
    ...Object.keys(before).filter((p) => !(p in after)),
  ];
}

function buildState() {
  const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
  const state = {};
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(url).pathname;
    const file = join(DIST, path, 'index.html');
    if (!existsSync(file)) throw new Error(`Seite aus der Sitemap fehlt im Build: ${path}`);
    state[path] = contentHash(readFileSync(file, 'utf8'));
  }
  return state;
}

async function submit(paths) {
  const body = JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: paths.map((p) => SITE + p),
  });
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body,
      signal: AbortSignal.timeout(20_000),
    });
    // 200 = angenommen, 202 = angenommen, Schlüssel wird noch geprüft.
    if (res.status === 200 || res.status === 202) {
      return console.log(`${paths.length} Seiten an IndexNow gemeldet (HTTP ${res.status})`);
    }
    if (attempt === 3) throw new Error(`IndexNow lehnt ab: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 10_000));
  }
}

async function run(stateFile) {
  const after = buildState();
  const save = () => {
    mkdirSync(dirname(stateFile), { recursive: true });
    writeFileSync(stateFile, JSON.stringify(after));
  };
  if (!existsSync(stateFile)) {
    save();
    return console.log(`Kein früherer Stand: ${Object.keys(after).length} Seiten gemerkt, nichts gemeldet.`);
  }
  const paths = changedPaths(JSON.parse(readFileSync(stateFile, 'utf8')), after);
  console.log(`${paths.length} von ${Object.keys(after).length} Seiten geändert`);
  for (const p of paths.slice(0, 20)) console.log(`  ${p}`);
  // Erst nach angenommener Meldung merken: Scheitert sie, versucht es der nächste Lauf erneut.
  if (paths.length) await submit(paths);
  save();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await run(process.argv[2] ?? STATE_FILE);
}
