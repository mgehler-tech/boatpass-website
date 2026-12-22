/**
 * Zeichnungen in Ratgeber-Artikeln. Im Markdown steht an der gewünschten Stelle
 *   <!-- zeichnung: laengsseits -->
 * (deutsch wie englisch gleich); das Plugin setzt die Zeichnung mit den
 * Beschriftungen der jeweiligen Sprache ein.
 *
 * Aufbau wie components/NavFigure.astro: feste Höhe, das Bild wird seitlich
 * beschnitten statt verkleinert, damit die Schrift am Handy lesbar bleibt.
 * Alles Wesentliche steht deshalb zwischen x = 262 und x = 538. Die Nachtfarben
 * stehen in styles/figures.css: Wer hier eine Farbe ergänzt, zieht sie dort nach.
 *
 * Astro merkt sich gerenderte Artikel (node_modules/.astro). Nach Änderungen an
 * dieser Datei lokal einmal mit `npx astro build --force` bauen.
 *
 * Aussagen nur aus den Artikeln selbst, nichts Neues behaupten.
 */
const INK = '#0b1530', BLUE = '#2449d8', RED = '#c42222', WATER = '#d3e6f4', DEEP = '#b2d2e9', LAND = '#f3e7c3', HULL = '#fefefe', DECK = '#e6edf8';

const text = (x, y, t, { c = INK, a = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="15" font-weight="650" text-anchor="${a}" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const path = (d, c, w = 3.5, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const pin = (x, y, c = INK) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${c}" stroke-width="3"/>`;
/** Pfeilspitze bei (x, y), Richtung `deg` im Bild (0 = rechts, 90 = unten). */
const tip = (x, y, deg, c) => `<path transform="translate(${x} ${y}) rotate(${deg})" d="M-9 -6.500L2 0L-9 6.500" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Boot von oben, Bug nach rechts, Mitte bei (0, 0). */
const boat = (l, b, { ghost = false } = {}) => {
  const x = l / 2, y = b / 2;
  const hull = `M${-x} ${-y + 8}Q${-x} ${-y} ${-x + 8} ${-y}L${x * 0.2} ${-y}C${x * 0.6} ${-y} ${x * 0.88} ${-y * 0.45} ${x} 0C${x * 0.88} ${y * 0.45} ${x * 0.6} ${y} ${x * 0.2} ${y}L${-x + 8} ${y}Q${-x} ${y} ${-x} ${y - 8}Z`;
  if (ghost) return `<path d="${hull}" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="5 6"/>`;
  return `<path d="${hull}" fill="${HULL}" stroke="${INK}" stroke-width="3"/>`
    + `<rect x="${-x + 14}" y="${-y + 10}" width="${x * 0.95}" height="${b - 20}" rx="7" fill="${DECK}"/>`
    + `<path d="M${x * 0.1} ${-y + 9}Q${x * 0.3} 0 ${x * 0.1} ${y - 9}" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>`;
};
const g = (x, y, deg, body) => `<g transform="translate(${x} ${y}) rotate(${deg})">${body}</g>`;
const water = `<rect width="800" height="280" fill="${WATER}"/>`;
const waves = (ys) => ys.map(([x, y]) => path(`M${x} ${y}q9 -7 18 0t18 0`, DEEP, 3)).join('');

/** @type {Record<string, (de: boolean) => { label: string; caption: string; body: string }>} */
export const FIGURES = {
  laengsseits: (de) => ({
    label: de
      ? 'Boot längsseits am Steg, von oben. Vorleine vom Bug nach vorn, Achterleine vom Heck nach achtern. Der Vorspring läuft vom Bug schräg nach achtern, der Achterspring vom Heck schräg nach vorn. Drei Fender hängen auf der Stegseite.'
      : 'Boat alongside a pontoon, seen from above. Bow line from the bow forwards, stern line from the stern aft. The forward spring runs from the bow diagonally aft, the aft spring from the stern diagonally forward. Three fenders hang on the pontoon side.',
    caption: de
      ? 'Längsseits mit vier Leinen: Die beiden Springs verhindern, dass das Boot nach vorn oder achtern rutscht.'
      : 'Alongside with four lines: the two springs stop the boat from slipping forwards or backwards.',
    body: water + waves([[120, 130], [170, 236], [610, 150], [660, 240], [386, 262]])
      + `<rect width="800" height="80" fill="${LAND}"/>` + path('M0 80H800', INK, 3)
      + g(400, 172, 0, boat(224, 72))
      + [336, 400, 464].map((x) => `<rect x="${x - 10}" y="126" width="20" height="11" rx="5.500" fill="${INK}"/>`).join('')
      + path('M496 158L532 68', INK) + path('M292 144L268 68', INK) + path('M474 146L372 68', BLUE) + path('M312 142L428 68', RED)
      + pin(496, 158) + pin(292, 144) + pin(474, 146, BLUE) + pin(312, 142, RED)
      + pin(532, 68) + pin(268, 68) + pin(372, 68, BLUE) + pin(428, 68, RED)
      + text(390, 24, de ? 'Vorspring' : 'Forward spring', { c: BLUE, a: 'end' }) + text(408, 24, de ? 'Achterspring' : 'Aft spring', { c: RED })
      + text(262, 50, de ? 'Achterleine' : 'Stern line') + text(538, 50, de ? 'Vorleine' : 'Bow line', { a: 'end' })
      + text(306, 234, de ? 'Heck' : 'Stern', { a: 'middle' }) + text(494, 234, de ? 'Bug' : 'Bow', { a: 'middle' }),
  }),
  box: (de) => ({
    label: de
      ? 'Boot in der Box, von oben: Der Bug zeigt zum Steg und ist dort mit zwei Leinen fest. Vom Heck führt je eine Leine zu den beiden Pfählen.'
      : 'Boat in a box berth, seen from above: the bow points to the pontoon and is made fast there with two lines. One line leads from the stern to each of the two piles.',
    caption: de
      ? 'In der Box: zuerst die Leinen über die Pfähle legen, dann am Steg festmachen.'
      : 'In a box berth: get the lines onto the piles first, then make fast at the pontoon.',
    body: water + waves([[150, 120], [600, 140], [180, 230], [630, 236], [382, 268]])
      + `<rect width="800" height="46" fill="${LAND}"/>` + path('M0 46H800', INK, 3)
      + g(400, 140, -90, boat(156, 58))
      + path('M394 74L352 38', INK) + path('M406 74L448 38', INK) + path('M378 210L336 240', BLUE) + path('M422 210L464 240', BLUE)
      + pin(352, 36) + pin(448, 36)
      + [336, 464].map((x) => `<circle cx="${x}" cy="240" r="9" fill="${LAND}" stroke="${INK}" stroke-width="3"/>`).join('')
      + text(400, 28, de ? 'Steg' : 'Pontoon', { a: 'middle' })
      + text(346, 84, de ? 'Vorleine' : 'Bow line', { a: 'end' }) + text(346, 206, de ? 'Achterleine' : 'Stern line', { a: 'end', c: BLUE })
      + text(320, 246, de ? 'Pfahl' : 'Pile', { a: 'end' }) + text(480, 246, de ? 'Pfahl' : 'Pile'),
  }),
  mob: (de) => ({
    label: de
      ? 'Boot von oben, eine Person treibt an Steuerbord im Wasser. Das Ruder liegt hart zur Person: Der Bug dreht zu ihr hin, das Heck mit der Schraube schwenkt von ihr weg.'
      : 'Boat seen from above with a person in the water to starboard. The helm is hard over towards the person: the bow turns towards them, the stern with the propeller swings away.',
    caption: de
      ? 'Ruder hart zur Person: Das Heck und damit die Schraube schwenken von ihr weg.'
      : 'Helm hard over towards the person: the stern, and with it the propeller, swings away from them.',
    body: water + waves([[130, 90], [180, 210], [600, 80], [650, 210], [470, 50]])
      + g(404, 132, 0, boat(176, 62, { ghost: true })) + g(404, 122, 16, boat(176, 62))
      + path('M302 122C288 104 284 84 288 62', RED) + tip(288, 60, -84, RED)
      + path('M500 152C516 164 524 180 524 200', BLUE) + tip(524, 202, 92, BLUE)
      + `<circle cx="336" cy="214" r="15" fill="none" stroke="${RED}" stroke-width="7"/><circle cx="336" cy="214" r="6" fill="${INK}"/>`
      + text(306, 52, de ? 'Heck schwenkt weg' : 'Stern swings away', { c: RED }) + text(362, 214, 'Person')
      + text(538, 246, de ? 'Bug dreht zur Person' : 'Bow turns to person', { c: BLUE, a: 'end' }),
  }),
  ankern: (de) => ({
    label: de
      ? 'Boot vor Anker, von der Seite. Die lange Kette liegt vor dem Anker flach am Grund. Gestrichelt: Mit zu wenig Kette zieht das Boot steil nach oben am Anker.'
      : 'Boat at anchor, seen from the side. The long chain lies flat on the seabed in front of the anchor. Dashed: with too little chain the boat pulls steeply upwards on the anchor.',
    caption: de
      ? 'Mit genug Kette bleibt der Zug am Anker flach, er gräbt sich ein. Mit zu wenig wird der Zug steil, und der Anker rutscht.'
      : 'With enough chain the pull on the anchor stays flat and it digs in. With too little, the pull gets steep and the anchor drags.',
    body: `<rect width="800" height="280" fill="${HULL}" fill-opacity="0"/><rect width="800" height="78" fill="${DECK}"/><rect y="78" width="800" height="202" fill="${WATER}"/><path d="M0 228C160 220 300 236 460 230S700 222 800 230V280H0Z" fill="${LAND}"/>`
      + waves([[130, 120], [620, 110], [480, 128], [200, 170], [660, 176]])
      + `<path d="M268 56H366L352 90Q350 94 344 94H284Q276 94 274 86Z" fill="${HULL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M290 56L298 38H326L336 56" fill="${DECK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + path('M0 78H262M372 78H800', DEEP, 3)
      + path('M362 64L392 222', RED, 3.5, '7 8')
      + path('M364 62C384 150 420 226 470 228H512', BLUE)
      + `<path d="M510 228H532M532 228L520 214M532 228L520 242" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
      + path('M526 34H470', INK, 3) + tip(470, 34, 180, INK) + text(462, 39, 'Wind', { a: 'end' })
      + text(366, 170, de ? 'zu kurz:' : 'too short:', { c: RED, a: 'end' }) + text(366, 190, de ? 'steiler Zug' : 'steep pull', { c: RED, a: 'end' })
      + text(538, 176, de ? 'genug Kette:' : 'enough chain:', { c: BLUE, a: 'end' }) + text(538, 196, de ? 'flacher Zug' : 'flat pull', { c: BLUE, a: 'end' })
      + text(538, 268, de ? 'Anker' : 'Anchor', { a: 'end' }),
  }),
  heckschwung: (de) => ({
    label: de
      ? 'Boot von oben neben einem Steg, das nach Steuerbord abdreht. Es dreht um einen Punkt im vorderen Teil des Rumpfes: Der Bug kommt vom Steg frei, das Heck schwenkt zum Steg hin aus.'
      : 'Boat seen from above next to a jetty, turning to starboard. It rotates around a point in the forward part of the hull: the bow clears the jetty, the stern swings out towards it.',
    caption: de
      ? 'Bei Vorausfahrt liegt der Drehpunkt vorn. Beim Abdrehen schwenkt das Heck deshalb zum Steg.'
      : 'Moving ahead, the pivot point lies forward. When you turn away, the stern therefore swings towards the jetty.',
    body: water + waves([[600, 70], [650, 190], [470, 236], [560, 250]])
      + `<rect width="306" height="280" fill="${LAND}"/>` + path('M306 0V280', INK, 3)
      + g(400, 138, -90, boat(182, 60, { ghost: true }))
      + `<g transform="rotate(22 400 104)">${g(400, 138, -90, boat(182, 60))}</g>`
      + path('M402 248C386 254 366 252 350 242', RED) + tip(348, 240, 214, RED)
      + path('M414 30C430 26 446 28 460 36', BLUE) + tip(462, 37, 32, BLUE)
      + `<circle cx="400" cy="104" r="6.500" fill="#fff" stroke="${INK}" stroke-width="3"/>`
      + text(284, 60, de ? 'Steg' : 'Jetty', { a: 'middle' }) + text(538, 60, de ? 'Bug dreht' : 'Bow turns', { c: BLUE, a: 'end' })
      + text(538, 112, de ? 'Drehpunkt' : 'Pivot point', { a: 'end' }) + text(538, 222, de ? 'Heck schwenkt' : 'Stern swings', { c: RED, a: 'end' }) + text(538, 242, de ? 'zum Steg' : 'to the jetty', { c: RED, a: 'end' }),
  }),
};

export default function articleFigures() {
  return (/** @type {any} */ tree, /** @type {any} */ file) => {
    const de = !/[\\/]en[\\/]/.test(String(file.path ?? file.history?.[0] ?? ''));
    for (const node of tree.children) {
      const name = node.type === 'html' && node.value.match(/^<!--\s*zeichnung:\s*([\w-]+)\s*-->$/)?.[1];
      if (!name) continue;
      if (!FIGURES[name]) throw new Error(`Zeichnung „${name}“ gibt es nicht (${file.path})`);
      const { label, caption, body } = FIGURES[name](de);
      node.value = `<figure class="ar-draw nav-fig"><svg viewBox="0 0 800 280" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${body}</svg><figcaption>${caption}</figcaption></figure>`;
    }
  };
}
