#!/usr/bin/env node
/**
 * Scharfe Neuzeichnungen der amtlichen Abbildungen, die im Katalog nur in
 * Briefmarkengröße vorliegen (unter 200 px breit, am Handy unscharf).
 * Motiv, Farben, Anordnung und Seiten entsprechen dem amtlichen Bild.
 *
 *   node scripts/catalog-figures.mjs      rendert alle nach src/assets/catalog
 *
 * scripts/sync-catalog.mjs nimmt für diese Pfade ebenfalls die Zeichnung statt
 * der PNG aus der App, sonst wären die Bilder nach dem nächsten Abgleich wieder klein.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const RED = '#e3122f', GREEN = '#2fb457', BLUE = '#1238d6', YELLOW = '#f7dd12', NIGHT = '#06080d', W = '#ffffff', K = '#111111';

const svg = (w, h, body, bg = W) => ({ w, h, body: `<rect width="${w}" height="${h}" fill="${bg}"/>${body}` });
const line = (pts, c, sw = 2.5, o = '') => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
const poly = (pts, fill, c = 'none', sw = 2.5) => `<polygon points="${pts}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const rect = (x, y, w, h, fill, c = 'none', sw = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
const ball = (x, y, r, fill, c = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="2.5"/>`;
const square = (x, y, fill) => rect(x - 18, y - 18, 36, 36, fill);
const frame = (w, h) => rect(1.5, 1.5, w - 3, h - 3, 'none', K, 3);

// Wasser als versetzte Striche; fester Startwert, damit jeder Lauf gleich aussieht.
function sea(w, y0, h, c, gap = 10, x0 = 0) {
  let s = 7, out = line(`${x0},${y0} ${w},${y0}`, c, 2);
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = y0 + gap; y < h - 3; y += gap) {
    for (let x = x0 - rnd() * 30; x < w;) {
      const l = 18 + rnd() * 26, a = Math.max(x, x0 + 2), b = Math.min(x + l, w - 3);
      if (b - a > 5) out += line(`${a.toFixed(1)},${y} ${b.toFixed(1)},${y}`, c, 2);
      x += l + 8 + rnd() * 8;
    }
  }
  return out;
}

// ── Nachtbilder nur aus Lichtern ──
const lights = (w, h, body) => svg(w, h, body, NIGHT);

// ── Fahrzeug von der Seite ──
const barge = (dy = 0) => poly(`40,${194 + dy} 46,${213 + dy} 288,${213 + dy} 316,${181 + dy} 290,${194 + dy}`, W, K) + poly(`57,${153 + dy} 292,${153 + dy} 316,${181 + dy} 290,${194 + dy} 40,${194 + dy}`, W, K);
const tug = poly('50,206 57,228 293,228 321,181 295,206', W, K) + poly('77,152 292,152 321,181 295,206 50,206', W, K)
  + line('78,199 95,169 134,169', K, 2) + line('78,199 133,199', K, 2)
  + poly('102,184 109,155 122,155 128,184', W, K, 2) + `<ellipse cx="115.500" cy="154" rx="6.500" ry="3.500" fill="${W}" stroke="${K}" stroke-width="2"/><path d="M102 184q13 8 26 0" fill="${W}" stroke="${K}" stroke-width="2"/>`
  + poly('133,153 153,120 180,122 159,157', W, K) + poly('159,157 180,122 180,166 159,201', W, K) + poly('133,153 159,157 159,201 133,197', W, K);
const mast = (x, top, foot, arm) => line(`${x},${foot} ${x},${top} ${x + arm},${top}`, K, 2.5);
const cone = (x, y) => poly(`${x - 17},${y} ${x + 17},${y} ${x},${y + 32}`, BLUE, K, 2);

// ── Schwimmendes Gerät von vorn ──
const chain = (x1, y1, x2, y2, c, bg) => {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 9); let o = '';
  for (let i = 0; i <= n; i++) o += `<circle cx="${(x1 + ((x2 - x1) * i) / n).toFixed(1)}" cy="${(y1 + ((y2 - y1) * i) / n).toFixed(1)}" r="4" fill="${bg}" stroke="${c}" stroke-width="2"/>`;
  return o;
};
const front = (c, bg) => poly('107,146 180,130 251,146 243,166 115,166', bg, c) + line('180,130 180,166', c)
  + poly('142,58 219,58 219,138 180,130 142,138', bg, c) + line('142,93 219,93', c) + rect(149, 64, 63, 23, bg, c, 2);
const bank = (c, bg) => `<path d="M0 140 38 176 62 186 104 232 150 224 178 257H0Z" fill="${bg}"/>` + line('0,140 38,176 62,186 104,232', c)
  + `<path d="M104 232Q150 214 178 257" fill="none" stroke="${c}" stroke-width="2.500"/>`
  + [[6, 146, 6, 176], [16, 156, 16, 188], [26, 165, 26, 200], [44, 180, 44, 214], [54, 184, 54, 222], [66, 192, 66, 230], [78, 206, 78, 240], [90, 219, 90, 250], [116, 232, 100, 256], [130, 227, 114, 256], [144, 227, 128, 256], [156, 234, 143, 256], [166, 243, 158, 256]].map(p => line(`${p[0]},${p[1]} ${p[2]},${p[3]}`, c, 2)).join('');
const anchor = (c) => line('112,220 104,232', c, 3) + `<path d="M91 222Q98 238 116 240" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
const device = ({ night = false, extra = '', shore = false }) => {
  const c = night ? W : K, bg = night ? NIGHT : W;
  return svg(360, 258, sea(360, 166, 258, c) + (shore ? bank(c, bg) + chain(169, 143, 114, 217, c, bg) + anchor(c) : '') + extra + front(c, bg) + (shore ? chain(169, 143, 158, 158, c, bg) : chain(169, 143, 133, 191, c, bg)) + (night ? '' : frame(360, 258)), bg);
};
const bars = c => line('118,58 243,58', c) + line('118,93 243,93', c);
const yard = line('112,37 242,37', K) + line('177,37 177,58', K) + line('112,37 112,146', K) + line('242,37 242,146', K);
const rhomb = (x, y) => poly(`${x},${y - 21} ${x + 11},${y} ${x},${y + 21} ${x - 11},${y}`, GREEN, K, 2);
const boardG = x => rect(x, 57, 45, 45, GREEN) + rect(x + 15, 57, 15, 45, W) + line(`${x + 15},57 ${x + 15},102`, K, 1.5) + line(`${x + 30},57 ${x + 30},102`, K, 1.5) + rect(x, 57, 45, 45, 'none', K, 2);
const boardR = x => rect(x, 57, 45, 45, RED) + rect(x, 72, 45, 15, W) + line(`${x},72 ${x + 45},72`, K, 1.5) + line(`${x},87 ${x + 45},87`, K, 1.5) + rect(x, 57, 45, 45, 'none', K, 2);
// Flagge an schräger Stange: m = 1 rechts, -1 links; second = untere Hälfte.
const flag = (x0, y0, x1, y1, m, second) => {
  const L = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / L, (y1 - y0) / L], v = [-u[1] * m, u[0] * m];
  const at = (a, b) => `${(x1 - u[0] * a + v[0] * b).toFixed(1)},${(y1 - u[1] * a + v[1] * b).toFixed(1)}`;
  return line(`${x0},${y0} ${(x1 + u[0] * 4).toFixed(1)},${(y1 + u[1] * 4).toFixed(1)}`, K) + poly([at(0, 0), at(0, 42), at(14, 42), at(14, 0)].join(' '), RED) + poly([at(14, 0), at(14, 42), at(28, 42), at(28, 0)].join(' '), second) + (second === RED ? '' : line([at(14, 0), at(14, 42)].join(' '), K, 1.5)) + poly([at(0, 0), at(0, 42), at(28, 42), at(28, 0)].join(' '), 'none', K, 2);
};
// Festgefahren: Rumpf und Haus um 9° geneigt, darunter der ansteigende Grund.
const ground = c => `<path d="M0 181 22 186 40 193 62 194 88 202 116 210 140 217 168 219 190 212 214 212 236 220 262 228 290 236 318 246 360 256V258H0Z" fill="${c === W ? NIGHT : W}"/>` + line('0,181 22,186 40,193 62,194 88,202 116,210 140,217 168,219 190,212 214,212 236,220 262,228 290,236 318,246 360,254', c, 8);
const aground = ({ night, extra }) => {
  const c = night ? W : K, bg = night ? NIGHT : W;
  return svg(360, 258, sea(360, 166, 258, c) + poly('60,142 138,140 202,166 196,206 124,207 66,190', bg, c) + line('138,140 124,207', c) + line('62,166 200,168', c, 1.5) + extra(poly('108,62 180,74 168,152 138,140 97,141', bg, c) + line('102,98 174,110', c) + poly('114,69 173,79 170,102 110,92', bg, c, 2)) + ground(c) + (night ? '' : frame(360, 258)), bg);
};
// Schutzbedürftiges Fahrzeug, klein unter hohem Mast mit Rah.
const tall = ({ night, sign }) => {
  const c = night ? W : K, bg = night ? NIGHT : W;
  return svg(336, 257, line('167,62 167,138', c) + line('115,71 221,71', c) + line('221,71 221,216', c, 2) + poly('136,137 199,137 199,207 167,200 136,207', bg, c) + line('136,175 199,175', c) + rect(142, 143, 51, 27, bg, c, 2) + poly('106,212 167,200 229,214 224,229 112,229', bg, c) + line('167,200 167,229', c) + sign + sea(336, 230, 258, c, 9) + (night ? '' : frame(336, 257)), bg);
};
const wide = (w, h) => rect(0, 0, w, h, RED) + rect(w * 0.022, h * 0.33, w * 0.956, h * 0.34, W);

// ── Besen (umgekehrte Pricke) ──
const broom = () => {
  let o = poly('46,8 100,8 97,44 116,92 34,92 49,44', K);
  for (let i = 0; i <= 16; i++) { const x = 30 + i * 5.6; o += line(`${(73 + (x - 73) * 0.7).toFixed(1)},60 ${x.toFixed(1)},${104 + ((i * 7) % 5) * 4 - Math.abs(i - 8)}`, K, 3.6); }
  for (let i = 0; i <= 9; i++) o += line(`${50 + i * 5.3},20 ${48 + i * 5.7},${4 + ((i * 5) % 4) * 1.6}`, K, 4);
  return o + rect(49, 37, 48, 3.5, W);
};

export const FIGURES = {
  'binnen/120.webp': lights(363, 236, square(177, 44, W) + square(177, 86, W) + square(84, 194, GREEN) + square(277, 194, RED)),
  'binnen/123.webp': lights(366, 236, square(179, 39, W) + square(154, 92, W) + square(206, 92, W) + square(81, 193, GREEN) + square(280, 193, RED)),
  'binnen/124.webp': lights(366, 230, ball(183, 48, 23, GREEN) + ball(183, 107, 23, W)),
  'binnen/125.webp': lights(363, 240, ball(181, 41, 23, GREEN) + ball(181, 99, 23, W) + square(84, 197, GREEN) + square(278, 197, RED)),
  'binnen/196.webp': lights(309, 256, ball(153, 70, 25, RED) + ball(153, 180, 25, W)),

  'binnen/121.webp': svg(360, 260, sea(360, 192, 260, K, 11) + tug + line('0,205 62,172 78,163', K, 5) + poly('46,202 84,142 92,146 55,206', W, K, 2) + mast(279, 62, 173, 21)
    + rect(286, 67, 28, 44, W) + rect(286, 75, 28, 9, K) + rect(286, 84, 28, 12, YELLOW) + rect(286, 96, 28, 9, K) + rect(286, 67, 28, 44, 'none', K, 2) + frame(360, 260)),
  'binnen/122.webp': svg(358, 260, sea(358, 192, 260, K, 11) + barge() + line('0,195 46,170', K, 4) + line('315,178 358,201', K, 4) + mast(242, 45, 170, 25)
    + ball(267, 67, 17, YELLOW, K) + `<ellipse cx="267" cy="67" rx="6" ry="17" fill="none" stroke="${K}" stroke-width="1.500"/><path d="M250 67q17 9 34 0" fill="none" stroke="${K}" stroke-width="1.500"/>` + frame(358, 260)),
  'binnen/127.webp': svg(350, 258, sea(350, 188, 258, K, 13) + barge() + mast(211, 33, 173, 27) + cone(238, 40) + frame(350, 258)),
  'binnen/129.webp': svg(350, 258, barge(6) + mast(204, 20, 178, 26) + line('204,62 230,62', K) + cone(230, 27) + cone(230, 69) + frame(350, 258)),
  'binnen/131.webp': svg(350, 264, sea(350, 204, 264, K, 9) + barge(18) + mast(208, 57, 196, 26) + line('208,99 234,99', K) + line('208,141 234,141', K) + cone(234, 64) + cone(234, 106) + cone(234, 148) + frame(350, 264)),
  'binnen/132.webp': svg(351, 260, sea(351, 192, 260, K, 11) + `<g transform="translate(-14 0)">${tug}</g>` + poly('266,79 266,117 189,107', RED, K, 2) + line('266,117 250,99 266,79', K, 1.5) + line('267,175 267,74', K, 3) + frame(351, 260)),

  'binnen/145.webp': device({ night: true, extra: bars(W) + ball(118, 57, 14, RED) + ball(243, 57, 14, RED) + ball(118, 93, 14, W) + ball(243, 93, 14, W) }),
  'binnen/149.webp': device({ night: true, shore: true, extra: line('118,58 243,58', W) + line('219,93 243,93', W) + ball(118, 57, 14, RED) + ball(243, 57, 14, GREEN) + ball(243, 93, 14, GREEN) }),
  'binnen/152.webp': device({ night: true, extra: bars(W) + ball(118, 57, 14, GREEN) + ball(243, 57, 14, GREEN) + ball(118, 93, 14, GREEN) + ball(243, 93, 14, GREEN) }),
  'binnen/146.webp': device({ extra: flag(172, 134, 126, 84, -1, W) + flag(188, 134, 234, 84, 1, W) }),
  'binnen/150.webp': device({ shore: true, extra: yard + ball(112, 67, 14, RED, K) + rhomb(242, 69) + rhomb(242, 111) }),
  'binnen/153.webp': device({ extra: yard + rhomb(112, 69) + rhomb(112, 111) + rhomb(242, 69) + rhomb(242, 111) }),
  'binnen/151.webp': device({ shore: true, extra: line('100,58 262,58', K) + boardR(58) + boardG(258) }),
  'binnen/154.webp': device({ extra: line('100,58 262,58', K) + boardG(58) + boardG(258) }),

  'binnen/147.webp': aground({ night: true, extra: h => line('91,59 201,77', W) + line('174,110 196,114', W) + h + ball(91, 59, 15, RED) + ball(201, 77, 15, RED) + ball(196, 114, 15, W) }),
  'binnen/148.webp': aground({ night: false, extra: h => h + flag(136, 142, 92, 84, -1, RED) + flag(140, 142, 196, 98, 1, W) }),
  'binnen/155.1.webp': tall({ night: false, sign: rect(222, 76, 40, 26, W) + rect(222, 76, 40, 13, RED) + line('222,89 262,89', K, 1.5) + rect(222, 76, 40, 26, 'none', K, 2) }),
  'binnen/155.2.webp': tall({ night: true, sign: ball(221, 93, 14, RED) + ball(221, 126, 14, W) }),

  'binnen/20.webp': svg(380, 250, rect(0, 0, 380, 250, RED) + rect(40, 38, 302, 178, W) + poly('98,127 186,36 342,36 342,218 186,218', K)
    + `<g fill="none" stroke="${W}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M215 72 185 158H238M224 128V182"/><rect x="263" y="72" width="44" height="110" rx="22"/></g>`),
  'binnen/244.webp': svg(400, 280, wide(400, 280)),
  'binnen/26.webp': svg(176, 260, rect(5, 5, 166, 250, BLUE) + poly('5,5 21,5 171,232 171,255 156,255 5,29', W)),

  'see/123.2.webp': svg(300, 430, `<g fill="none" stroke="${K}" stroke-width="9" stroke-linecap="butt"><path d="M128 18H88L85 48Q124 42 127 68 126 94 80 88"/><path d="M205 38Q174 26 173 46 174 57 190 61 207 66 206 78 202 96 170 87"/></g><ellipse cx="84" cy="244" rx="59" ry="83" fill="none" stroke="${K}" stroke-width="5"/><path d="M50 170Q12 244 50 318" fill="none" stroke="${K}" stroke-width="9"/><circle cx="84" cy="230" r="30" fill="none" stroke="${K}" stroke-width="4" stroke-dasharray="14 10"/><path d="M84 296V404" stroke="${K}" stroke-width="7" stroke-dasharray="26 14"/><circle cx="192" cy="268" r="27" fill="none" stroke="${K}" stroke-width="4" stroke-dasharray="13 9"/><path d="M178 292 90 402" stroke="${K}" stroke-width="4" stroke-dasharray="16 12" fill="none"/><path d="M80 398V420M82 409 232 366" stroke="${K}" stroke-width="7"/><circle cx="256" cy="348" r="31" fill="${K}"/>`),
  'see/177.1.webp': svg(160, 256, rect(75, 16, 7, 228, K) + rect(15, 59, 130, 7, K) + line('127,66 127,82', K, 2) + rect(117, 82, 21, 72, RED, K, 2.5) + frame(160, 256)),
  'see/177.2.webp': svg(160, 258, rect(76, 16, 8, 230, W) + rect(15, 59, 131, 8, W) + line('127,66 127,204', W, 2) + ball(127, 101, 18, W) + ball(127, 151, 18, RED) + ball(127, 202, 18, W), NIGHT),
  'see/180.webp': svg(390, 294, `<defs><clipPath id="t"><path d="M4 290A117 117 0 0 1 36 206L170 48Q216 10 282 9 372 16 386 96 386 122 370 146L240 288Z"/></clipPath></defs><path d="M4 290A117 117 0 0 1 36 206L170 48Q216 10 282 9 372 16 386 96 386 122 370 146L240 288Z" fill="${W}"/><g clip-path="url(#t)"><path d="M118 176 276 6 312 6 150 176Z" fill="${YELLOW}" stroke="${K}" stroke-width="2.500"/><path d="M126 110Q176 66 236 92 300 122 318 196L304 214Q288 142 228 112 174 88 126 110Z" fill="${YELLOW}" stroke="${K}" stroke-width="2.500"/><path d="M206 84 238 84 226 116 192 108Z" fill="${YELLOW}"/></g><path d="M4 290A118 118 0 0 1 240 290" fill="${W}" stroke="${K}" stroke-width="3"/><path d="M110 173H140L136 289H107Z" fill="${YELLOW}" stroke="${K}" stroke-width="2.500"/><path d="M36 206 170 48Q216 10 282 9 372 16 386 96 386 122 370 146L240 288" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M0 290H308" stroke="${K}" stroke-width="3"/>`),
  'see/185.webp': svg(312, 260, rect(44, 44, 118, 72, YELLOW) + rect(162, 44, 120, 72, K) + rect(44, 116, 118, 71, K) + rect(162, 116, 120, 71, YELLOW) + rect(44, 44, 238, 143, 'none', K, 3) + `<path d="M25 30V240l5-6 5 6 5-6 5 6V30Z" fill="${W}" stroke="${K}" stroke-width="2.500" stroke-linejoin="round"/><path d="M19 30A17 18 0 0 1 53 30Z" fill="${W}" stroke="${K}" stroke-width="2.500"/>`),
  'see/191.webp': svg(148, 262, `<g transform="translate(25 6) scale(.67)">${broom()}</g>` + rect(65, 108, 17, 139, W, K, 2.5) + line('2,248 146,248', K, 3) + line('4,254 34,254', K, 2) + line('100,254 144,254', K, 2)),
  'see/260.webp': svg(224, 262, `<path d="M90 8 36 60 141 169" fill="none" stroke="${K}" stroke-width="17" stroke-linejoin="round"/><path d="M66 88 92 62" stroke="${K}" stroke-width="17"/><circle cx="168" cy="202" r="43" fill="${W}" stroke="${K}" stroke-width="9"/>`),
};

/** Rendert eine Zeichnung in derselben Größe wie die übrigen Katalogbilder (höchstens 800 px). */
export async function renderFigure(path, out) {
  const { w, h, body } = FIGURES[path];
  const k = 800 / Math.max(w, h);
  mkdirSync(dirname(out), { recursive: true });
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).webp({ quality: 90 }).toFile(out);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src/assets/catalog');
  await Promise.all(Object.keys(FIGURES).map(p => renderFigure(p, join(dir, p))));
  console.log(`${Object.keys(FIGURES).length} Zeichnungen geschrieben`);
}
