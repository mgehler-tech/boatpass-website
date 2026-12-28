// @ts-check
// Typografie-Schritt nach dem Build: arbeitet nur auf Textknoten der fertigen
// HTML-Seiten. So gilt er auch für Blogartikel, die automatisch entstehen, und
// niemand muss beim Schreiben an Sonderzeichen denken.
//
// 1. „9,99 €": geschütztes Leerzeichen, damit Zahl und Eurozeichen nie in zwei
//    Zeilen stehen.
// 2. Deutsche Seiten: „Wort" und „Wort” enden mit “. Markdown (smartypants)
//    schließt sonst englisch.
// 4. Schallsignale in Artikeln: ● und ▬ werden zu gezeichneten Zeichen
//    (article.css), damit sie in jeder Schrift gleich aussehen und vorgelesen
//    werden. Im Markdown bleiben die Zeichen stehen.
// 3. Überschriften, Faktenlisten (dt, dd), Tabellen und Listentitel: weiche Trennstriche in langen Komposita. Ohne sie bricht
//    der Browser auf dem Handy mitten im Wort („Sportbootführerschei-n").
//    Feste Liste statt hyphens:auto, weil die Trennmuster nicht in jedem
//    Browser geladen sind.
// 5. Gedankenstrich: geschütztes Leerzeichen davor, damit keine Zeile mit „–"
//    beginnt. Ebenso in „z. B.", „d. h.", „u. a." auf deutschen Seiten.
// 6. Englische Seiten: deutsche Fachwörter bekommen lang="de", damit
//    Screenreader sie deutsch aussprechen (WCAG 3.1.2).
// 7. Markdown-Reste: Tabellen kommen in einen benannten, per Tastatur
//    verschiebbaren Rahmen (WCAG 2.1.1), leere Kopfzellen bekommen einen
//    Vorlesetext, Checklisten ein gezeichnetes Kästchen statt eines
//    deaktivierten Formularfelds ohne Namen.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NBSP = '\u00A0';
const SHY = '\u00AD';

// Wortstämme mit Trennstellen. Endungen (-s, -n, -en …) hängen von selbst an.
// Längere Stämme zuerst, damit „Binnenschifffahrtsstraße" vor „Binnenschifffahrt" greift.
const STEMS = [
  'Sportküsten|schiffer|schein', 'Sportboot|führer|schein', 'Boots|führer|schein', 'Sportboot|führer', 'Sportboot|fahrer',
  'Binnen|schifffahrts|straßen|ordnung', 'Binnen|schifffahrts|straße', 'Binnen|schifffahrt|straße', 'See|schifffahrts|straßen|ordnung', 'See|schifffahrts|straße', 'Bundes|wasser|straße', 'Landes|wasser|straße',
  'Bodensee|schiffer|patent', 'Binnen|schifffahrts|funk', 'Binnen|schiffs|register', 'Binnen|schifffahrt', 'Berufs|schifffahrt', 'Sport|schifffahrt',
  'Schifffahrts|zeichen', 'Schifffahrts|hindernis', 'Schifffahrts|ordnung', 'Schifffahrts|recht',
  'Kollisions|verhütungs|regel', 'Verkehrs|trennungs|gebiet', 'Verkehrs|trennung', 'Verkehrs|beschränkung', 'Verkehrs|vorschrift', 'Verkehrs|richtung',
  'Selbst|bedienungs|schleuse', 'Schleusen|durchfahrt', 'Schleusen|vorhafen', 'Schleusen|signal', 'Schleusen|kammer', 'Brücken|durchfahrt',
  'Bootshaft|pflicht|versicherung', 'Boots|versicherung', 'Kasko|versicherung', 'Versicherungs|risiko',
  'Geschwindigkeits|berechnung', 'Geschwindigkeits|begriff', 'Höchst|geschwindigkeit', 'Geschwindig|keit',
  'Sicherheits|ausrüstung', 'Sicherheits|information', 'Sicherheits|maßnahme', 'Sicht|beeinträchtigung', 'Grund|ausrüstung',
  'Verbraucher|batterie', 'Registrierungs|pflicht', 'Feststellungs|pflicht', 'Fahrerlaubnis|pflicht', 'Führerschein|pflicht', 'Beobachter|pflicht', 'Aufsichts|pflicht', 'Sorgfalts|pflicht', 'Ausweich|pflicht', 'ausweich|pflichtig', 'kurshalte|pflichtig', 'Kurshalte|pflichtig',
  'Nutzungs|bedingung', 'Nutzungs|voraussetzung', 'Datenschutz|erklärung', 'Prüfungs|bedingung', 'Prüfungs|simulation', 'Prüfungs|anmeldung', 'Prüfungs|gebühr', 'Prüfungs|ordnung', 'Prüfungs|relevanz', 'prüfungs|relevant', 'Wiederholungs|prüfung', 'Prüfungs|frage',
  'Navigations|aufgabe', 'Navigations|besteck', 'Navigations|licht', 'Navigations|frage', 'Satelliten|navigation', 'Koppel|navigation', 'Bestehens|grenze', 'Ausgangs|lage', 'Identifikations|system',
  'Magnetkompass|ablenkung', 'Magnet|kompass', 'Besteck|versetzung', 'Deviations|tabelle', 'Strom|versetzung',
  'Kurzstrecken|zeugnis', 'Funkbetriebs|zeugnis', 'Sprechfunk|zeugnis', 'Befähigungs|nachweis', 'Fachkunde|nachweis', 'Sachkunde|nachweis', 'Führungs|zeugnis', 'Verbands|schein', 'Jugend|segelschein',
  'Gewässer|verunreinigung', 'Gewässer|abschnitt', 'Wasserschutz|polizei', 'Wassersport|fahrzeug', 'Wassersport|anhänge', 'Wasser|motorrad', 'Naturschutz|gebiet', 'Befahrens|möglichkeit', 'Befahrens|regelung',
  'Propeller|drehrichtung', 'Unterwasser|reinigung', 'Unterwasser|schiff', 'Landstrom|versorgung', 'Verbrennungs|motor', 'Verbrennungs|verletzung', 'Wellenschlag|schaden', 'Wellenschlag|schäden',
  'Schallsignal|anlage', 'Nebelsignal|gerät', 'Seenot|signalmittel', 'Nordkardinal|zeichen', 'Kardinal|zeichen', 'Positions|laterne', 'Positions|licht', 'Zweifarben|laterne', 'Quermarken|feuer', 'Fischerei|fahrzeug', 'Maschinen|fahrzeug', 'Maschinen|antrieb', 'Antriebs|maschine',
  'Küsten|verkehrszone', 'Küsten|gewässer', 'Binnen|gewässer', 'Einzel|gefahrenstelle', 'Betonnungs|richtung', 'Bezugs|wasserstand', 'Hochwasser|marke', 'Niedrigwasser|zeit', 'Durchfahrts|höhe',
  'Festmacher|leine', 'Leinen|führung', 'Kraftstoff|verbrauch', 'Pflicht|ausstattung', 'Ausstattungs|merkmal', 'Kennzeichnungs|art', 'Boots|kennzeichen', 'Boots|fahrschule', 'Wasser|fahrschule', 'Übergabe|protokoll', 'Winterlager|vertrag', 'Flaggen|zertifikat', 'Ersatz|ausfertigung', 'Ordnungs|widrigkeit', 'Fahr|untüchtigkeit',
  'Wetter|information', 'Wetter|entwicklung', 'See|wetterbericht', 'Starkwind|warnung', 'Gewitter|verhalten', 'Sonder|veranstaltung', 'Sonder|vorschrift', 'Sonder|regelung', 'Schnellfahr|korridor', 'Verhaltens|maßregel', 'Verwechslungs|gefahr', 'Verwechslungs|falle',
  'manövrier|behindert', 'manövrier|unfähig', 'Manövrier|fähigkeit', 'Manövrier|unfähig', 'Entscheidungs|hilfe', 'Gesamt|fragenkatalog', 'Fragen|korrektur', 'Segel|zusatzfrage', 'Kosten|vergleich', 'Anmelde|voraussetzung', 'Voraus|setzung', 'Vergleichs|tabelle', 'Übersichts|tabelle', 'Auftriebs|klasse', 'Übernahme|check', 'BOOTS|AUSBILDUNG', 'Rettungs|weste', 'Bearbeitungs|dauer', 'Gelegenheits|lerner', 'Besondere|rheiten',
].sort((a, b) => b.length - a.length);

const stemRe = new RegExp(`(?<![\\p{L}${SHY}])(?:${STEMS.map((s) => s.replaceAll('|', '')).join('|')})`, 'gu');
const stemMap = new Map(STEMS.map((s) => [s.replaceAll('|', ''), s.replaceAll('|', SHY)]));

// Deutsche Fachwörter in englischem Text, am Wortanfang erkannt. Namen von
// Städten und Gewässern gehören nicht dazu (Eigennamen sind ausgenommen).
const GERMAN_WORD = /(?<![\p{L}-])(?:Sportboot|Sportküsten|Sportsee|Sporthochsee|Sportschiff|Sportpatent|Bootsführer|Bootsfahrschule|Bootsprüfung|Binnenschiff|Seeschiff|Schifffahrt|Schiffsführer|Bodensee-?[Ss]chiff|Verbandsschein|Jugendsegelschein|Jüngstensegelschein|Ferienpatent|Charterschein|Charterbescheinigung|Funkbetriebs|Sprechfunk|UKW-Sprechfunk|Kollisionsverhütungs|Ordnungswidrigkeit|Fahruntüchtigkeit|Wasserschutzpolizei|Wasserstraßen|Wasserskiverordnung|Landratsamt|Bergfahrt|Talfahrt|Lichterführung|Altölverordnung|Meldebescheinigung|Umweltbundesamt|Straßenverkehrsgesetz|Motoryachtverband|Segler-Verband|Fahrwasser|Funkelfeuer)[\p{L}-]*/gu;

const INLINE = new Set(['a', 'b', 'strong', 'em', 'i', 'span', 'small', 'code', 'mark', 'abbr', 's', 'u', 'sup', 'sub', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'pre', 'svg', 'title', 'select', 'noscript']);

/** @param {string} html */
export function polish(html) {
  const german = /<html[^>]*\slang="de"/.test(html);
  const english = /<html[^>]*\slang="en"/.test(html);
  let inBody = false;
  let raw = '';
  let heading = 0;
  let row = '';
  let rowDepth = 0;
  let quoteOpen = false;
  return html.replace(/<!--[\s\S]*?-->|<\/?([a-zA-Z][\w-]*)\b[^>]*>|[^<]+/g, (token, /** @type {string | undefined} */ tag) => {
    if (token.startsWith('<!--')) return token;
    if (tag) {
      const name = tag.toLowerCase();
      const closing = token[1] === '/';
      if (raw) { if (closing && name === raw) raw = ''; return token; }
      if (name === 'body') inBody = !closing;
      if (RAW.has(name) && !closing && !token.endsWith('/>')) { raw = name; return token; }
      if (/^(h[1-3]|d[dt]|t[dh])$/.test(name)) heading += closing ? -1 : 1;
      // Listentitel sind p oder div; gleichnamige Kinder mitzählen.
      if (row === name) { rowDepth += closing ? -1 : 1; if (!rowDepth) { row = ''; heading--; } }
      else if (!row && !closing && /\sclass="[^"]*\bpg-row-title\b/.test(token)) { row = name; rowDepth = 1; heading++; }
      if (!INLINE.has(name)) quoteOpen = false;
      return token;
    }
    if (raw) return token;
    let text = token.replace(/(\d)(?: |&#160;)€/g, `$1${NBSP}€`).replace(/ –(?=\s|$)/g, `${NBSP}–`);
    if (english && inBody) text = text.replace(GERMAN_WORD, (m) => `<span lang="de">${m}</span>`);
    if (german && /[„"”]|&quot;/.test(text)) {
      text = text.replace(/„|“|”|"|&quot;/g, (q) => {
        if (q === '„') { quoteOpen = true; return q; }
        if (q === '“') { quoteOpen = false; return q; }
        if (quoteOpen) { quoteOpen = false; return '“'; }
        return q;
      });
    }
    if (german) text = text.replace(/(?<!\p{L})(?:z\. B|d\. h|u\. a|u\. U|v\. a|z\. T|o\. Ä|i\. d\. R)\./gu, (m) => m.replaceAll(' ', NBSP));
    if (heading > 0) text = text.replace(stemRe, (m) => stemMap.get(m) ?? m);
    // 4. Schallsignale: „● ▬" wird zu gezeichneten Zeichen mit Vorlesetext.
    text = text.replace(/[●▬](?:[ \u00A0]?[●▬])*/g, (sig) => {
      const tones = [...sig].filter((c) => c === '●' || c === '▬');
      const word = german ? { '●': 'kurz', '▬': 'lang' } : { '●': 'short', '▬': 'long' };
      return `<span class="ar-sig" role="img" aria-label="${tones.map((c) => word[/** @type {'●' | '▬'} */ (c)]).join(', ')}">${tones.map((c) => (c === '●' ? '<i></i>' : '<i class="l"></i>')).join('')}</span>`;
    });
    return text;
  });
}

/** Markdown-Tabellen, leere Kopfzellen und Checklisten in Artikeln. @param {string} html */
export function markdownFixes(html) {
  if (!html.includes('article-body')) return html;
  const german = /<html[^>]*\slang="de"/.test(html);
  return html
    .replace(/<table>[\s\S]*?<\/table>/g, (table, at) => {
      const before = html.slice(0, at);
      const head = [...before.slice(-6000).matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].pop()?.[1] ?? '';
      const name = head.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;').trim();
      const label = german ? `Tabelle${name ? `: ${name}` : ''}` : `Table${name ? `: ${name}` : ''}`;
      const cells = table.replace(/<th([^>]*)><\/th>/g, `<th$1><span class="sr-only">${german ? 'Merkmal' : 'Feature'}</span></th>`);
      return `<div class="ar-table" role="region" tabindex="0" aria-label="${label}">${cells}</div>`;
    })
    // Amtliche Zeichnung mit Bildtext: im Markdown ein Bild, in der Zeile darunter
    // der Text kursiv. Daraus wird eine Abbildung (article.css, .ar-sign).
    .replace(/<p>(<img [^>]*>)\s*<em>([\s\S]*?)<\/em><\/p>/g, '<figure class="ar-sign">$1<figcaption>$2</figcaption></figure>')
    .replace(/<input type="checkbox" disabled(?:="")?\s*\/?>/g, '<span class="ar-box" aria-hidden="true"></span>');
}

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
}

/** @returns {import('astro').AstroIntegration} */
export default function typography() {
  return {
    name: 'boatpass-typography',
    hooks: {
      'astro:build:done': ({ dir }) => {
        for (const file of htmlFiles(fileURLToPath(dir))) {
          const html = readFileSync(file, 'utf8');
          const out = polish(markdownFixes(html));
          if (out !== html) writeFileSync(file, out);
        }
      },
    },
  };
}
