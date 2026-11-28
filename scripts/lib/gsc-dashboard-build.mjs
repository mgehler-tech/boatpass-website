/**
 * Baut aus dem GSC-Report (fetch-gsc-data.mjs) die Datendateien für den Reiter „Website“
 * im Dashboard „BoatPass: Finanzen & Marketing“. Reine Rechnerei ohne Ein-/Ausgabe und ohne
 * Imports, damit sie sich auch ohne Node testen lässt. Aufrufer: scripts/gsc-dashboard-data.mjs.
 *
 * Ausgabe (je Datei ein Objekt mit `generated` und `rows` bzw. Kennzahlen):
 *   web_summary  – Kennzahlen der letzten 28 Tage gegen die 28 Tage davor
 *   web_weeks    – Wochenverlauf (nur vollständige Wochen Mo–So), bis zu 16 Monate
 *   web_queries  – Top-Suchanfragen mit Positionsveränderung
 *   web_pages    – Top-Seiten, markiert wenn „kurz vor Seite 1“ (Position 5–20)
 *   web_actions  – Änderungen der Routine „GSC-Umsetzung“ mit Wirkung (aus dem Protokoll)
 */

const SITE = 'https://boatpass.de';
const strip = (u) => (u.startsWith(SITE) ? u.slice(SITE.length) || '/' : u);
const round = (n, d) => (n == null || !isFinite(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

/** Summen über GSC-Zeilen; Position impressionsgewichtet (so wie die Search Console mittelt). */
function totals(rows) {
  let clicks = 0;
  let impressions = 0;
  let posWeighted = 0;
  for (const r of rows) {
    clicks += r.clicks || 0;
    impressions += r.impressions || 0;
    posWeighted += (r.position || 0) * (r.impressions || 0);
  }
  return {
    clicks,
    impressions,
    ctr: impressions ? round((clicks / impressions) * 100, 2) : null,
    position: impressions ? round(posWeighted / impressions, 1) : null,
  };
}

function inRange(day, range) {
  return day >= range.startDate && day <= range.endDate;
}

/** Montag der ISO-Woche (UTC) als YYYY-MM-DD. */
function mondayOf(isoDay) {
  const d = new Date(`${isoDay}T00:00:00Z`);
  const offset = (d.getUTCDay() + 6) % 7; // Mo = 0
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

function buildWeeks(daily) {
  const byWeek = new Map();
  for (const r of daily) {
    const day = r.keys[0];
    const wk = mondayOf(day);
    if (!byWeek.has(wk)) byWeek.set(wk, []);
    byWeek.get(wk).push(r);
  }
  return [...byWeek.entries()]
    .filter(([, rows]) => rows.length === 7) // angebrochene Wochen weglassen
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([week, rows]) => ({ week, ...totals(rows) }));
}

function topQueryByPage(queryPage) {
  const best = {};
  for (const r of queryPage || []) {
    const [q, u] = r.keys;
    const p = strip(u);
    if (!best[p] || r.impressions > best[p].impressions) best[p] = { query: q, impressions: r.impressions, position: r.position };
  }
  return best;
}

/** Zahl aus einer Protokollzelle: „8,4“, „1.111“, „0,9 %“, „Pos 8,4“ → Number. */
function parseNum(cell) {
  const m = String(cell || '').match(/-?\d[\d.]*(,\d+)?/);
  if (!m) return null;
  return Number(m[0].replace(/\./g, '').replace(',', '.'));
}

/** Tabellenzeilen aus docs/seo-automation/gsc-umsetzung-log.md. */
function parseLog(md) {
  const rows = [];
  for (const line of String(md || '').split('\n')) {
    if (!/^\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(line)) continue;
    const c = line.split('|').slice(1, -1).map((s) => s.trim());
    if (c.length < 8) continue;
    const pr = (c[7].match(/https?:\/\/\S+?(?=\)|\s|$)/) || [null])[0];
    rows.push({
      date: c[0],
      page: c[1].replace(/`/g, ''),
      action: c[2],
      query: c[3],
      before: { position: parseNum(c[4]), impressions: parseNum(c[5]), ctr: parseNum(c[6]) },
      pr,
    });
  }
  return rows;
}

export function buildDashboard(report, logMd, generatedAt) {
  const generated = generatedAt || report.generatedAt;
  const daily = report.daily || [];
  const out = {};

  // Kennzahlen: aus den Tageswerten, damit Klicks/Impressionen nicht an der Zeilengrenze
  // der Seiten-Abfrage (250) abgeschnitten werden. Ohne Tageswerte Fallback auf Seiten.
  const cur = daily.length ? totals(daily.filter((r) => inRange(r.keys[0], report.period))) : totals(report.pages || []);
  const prev = daily.length
    ? totals(daily.filter((r) => inRange(r.keys[0], report.previousPeriod)))
    : totals(report.prevPages || []);
  out.web_summary = {
    generated,
    period: report.period,
    previousPeriod: report.previousPeriod,
    current: { ...cur, pages: (report.pages || []).filter((p) => p.impressions > 0).length },
    previous: { ...prev, pages: (report.prevPages || []).filter((p) => p.impressions > 0).length },
  };

  const weeks = buildWeeks(daily);
  if (weeks.length) out.web_weeks = { generated, rows: weeks };

  const prevQueryPos = new Map((report.prevQueries || []).map((r) => [r.keys[0], r.position]));
  const queries = [...(report.queries || [])]
    .sort((a, b) => b.impressions - a.impressions || (a.keys[0] < b.keys[0] ? -1 : 1))
    .slice(0, 30)
    .map((r) => ({
      query: r.keys[0],
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: round(r.ctr * 100, 2),
      position: round(r.position, 1),
      previousPosition: prevQueryPos.has(r.keys[0]) ? round(prevQueryPos.get(r.keys[0]), 1) : null,
    }));
  if (queries.length) out.web_queries = { generated, rows: queries };

  const topQ = topQueryByPage(report.queryPage);
  const prevPagePos = new Map((report.prevPages || []).map((r) => [strip(r.keys[0]), r.position]));
  const pages = [...(report.pages || [])]
    .sort((a, b) => b.impressions - a.impressions || (a.keys[0] < b.keys[0] ? -1 : 1))
    .slice(0, 40)
    .map((r) => {
      const p = strip(r.keys[0]);
      return {
        page: p,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: round(r.ctr * 100, 2),
        position: round(r.position, 1),
        previousPosition: prevPagePos.has(p) ? round(prevPagePos.get(p), 1) : null,
        nearPageOne: r.position >= 5 && r.position <= 20 && r.impressions >= 80,
        topQuery: topQ[p] ? topQ[p].query : null,
      };
    });
  if (pages.length) out.web_pages = { generated, rows: pages };

  const nowByPage = new Map((report.pages || []).map((r) => [strip(r.keys[0]), r]));
  const actions = parseLog(logMd).map((a) => {
    const now = nowByPage.get(a.page);
    return {
      ...a,
      now: now
        ? { position: round(now.position, 1), impressions: now.impressions, ctr: round(now.ctr * 100, 2) }
        : null,
    };
  });
  // Auch ohne Einträge schreiben, damit der Reiter „noch keine Änderungen“ zeigen kann.
  out.web_actions = { generated, rows: actions };

  return out;
}

export const _test = { totals, mondayOf, buildWeeks, parseNum, parseLog, strip };
