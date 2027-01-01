#!/usr/bin/env node
/**
 * Meldet geänderte Seiten an IndexNow (Bing, Yandex, Seznam, Naver …). Der
 * Bing-Index speist auch DuckDuckGo, Ecosia und Copilot. Google nimmt nicht teil.
 *
 *   node scripts/indexnow.mjs prepare   nach dem Build, vor dem Deploy
 *   node scripts/indexnow.mjs submit    nach dem Deploy
 *
 * „prepare“ bildet je Sitemap-Seite einen Hash über Title, Description und den
 * Text in <main>, vergleicht ihn mit dem Stand, der gerade online ist
 * (/indexnow-state.json), und legt den neuen Stand in dist/ ab. So werden nur
 * Seiten gemeldet, deren Inhalt sich wirklich geändert hat, nicht bei jedem
 * täglichen Neubau alle. Ist der Online-Stand nicht lesbar, wird nichts
 * gemeldet. Alle Seiten wurden am 01.01.2027 einmal gemeldet.
 *
 * Der Schlüssel ist laut Protokoll öffentlich: Er liegt als /<KEY>.txt auf der
 * Website und belegt nur, dass die Meldung vom Betreiber kommt.
 * https://www.indexnow.org/documentation
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const KEY = '03aa2b77b46efd9180a183d13da07aeb';
export const STATE_PATH = '/indexnow-state.json';
const SITE = 'https://boatpass.de';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const PENDING = join(process.env.RUNNER_TEMP ?? tmpdir(), 'indexnow-pending.json');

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

async function prepare() {
  const after = buildState();
  writeFileSync(join(DIST, STATE_PATH), JSON.stringify(after));
  // Eigene Adresse je Lauf: Am 01.01.2027 sah der zweite Lauf den Stand des ersten
  // nicht und meldete alle Seiten erneut, vermutlich wegen eines gecachten 404.
  const res = await fetch(`${SITE}${STATE_PATH}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  console.log(`Online-Stand: HTTP ${res.status}, Cache ${res.headers.get('cf-cache-status')}, Alter ${res.headers.get('age') ?? 0} s`);
  if (!res.ok) throw new Error('Online-Stand nicht lesbar, es wird nichts gemeldet.');
  const paths = changedPaths(await res.json(), after);
  writeFileSync(PENDING, JSON.stringify(paths));
  console.log(`${paths.length} von ${Object.keys(after).length} Seiten geändert`);
  for (const p of paths.slice(0, 20)) console.log(`  ${p}`);
}

async function submit() {
  const paths = existsSync(PENDING) ? JSON.parse(readFileSync(PENDING, 'utf8')) : [];
  if (!paths.length) return console.log('Nichts zu melden.');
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const run = { prepare, submit }[process.argv[2]];
  if (!run) throw new Error('Aufruf: node scripts/indexnow.mjs prepare|submit');
  await run();
}
