/**
 * Motorboot bei Nacht (NightLights.astro): kleines Modell aus Flächen, das für
 * jeden Blickwinkel in SVG-Pfade gerechnet wird. Dieselbe Funktion zeichnet das
 * Startbild beim Bauen (steht ohne JavaScript im HTML) und jede Drehung im
 * Browser. Kein WebGL, keine Bibliothek.
 *
 * Winkel = wo der Betrachter steht, vom Bug des Boots aus im Uhrzeigersinn:
 * 0 vorn, 90 Steuerbord, 180 achtern, 270 Backbord. Die Lichter folgen den
 * Sektoren nach KVR Regel 21: Topplicht 225°, Seitenlichter je 112,5°,
 * Hecklicht 135°.
 */
type P3 = [number, number, number]; // x voraus, y Steuerbord, z oben (Meter)

export type View = 'ahead' | 'starboard' | 'astern' | 'port';
export type Light = 'top' | 'green' | 'red' | 'stern';

const TILT = (7 * Math.PI) / 180;
const SCALE = 30;
/** Genau von vorn sieht man beide Seitenlichter; dafür etwas Spiel. */
const AHEAD = 6;

const deck: P3[] = [[5, 0, 1.75], [3.2, 1.1, 1.5], [0, 1.5, 1.28], [-4, 1.4, 1.15], [-4, -1.4, 1.15], [0, -1.5, 1.28], [3.2, -1.1, 1.5]];
const keel: P3[] = [[4.3, 0, 0], [2.6, 0.72, 0], [0, 1.18, 0], [-3.9, 1.15, 0], [-3.9, -1.15, 0], [0, -1.18, 0], [2.6, -0.72, 0]];
const cabLow: P3[] = [[2, 0.8, 1.42], [-1.7, 0.98, 1.22], [-1.7, -0.98, 1.22], [2, -0.8, 1.42]];
const cabTop: P3[] = [[0.7, 0.7, 2.55], [-1.7, 0.78, 2.5], [-1.7, -0.78, 2.5], [0.7, -0.7, 2.55]];
const ring = (low: P3[], top: P3[]): P3[][] => low.map((_, i) => { const j = (i + 1) % low.length; return [low[i], low[j], top[j], top[i]]; });

const hullFaces = ring(keel, deck);
const cabFaces = ring(cabLow, cabTop);
/** Fenster: Kajütflächen, zur Mitte hin eingerückt (Anteil längs, unten, oben). */
const inset = ([a, b, c, d]: P3[], m: number, lo: number, hi: number): P3[] => {
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const at = (u: number, v: number) => mix(mix(a, b, u), mix(d, c, u), v);
  return [at(m, lo), at(1 - m, lo), at(1 - m, hi), at(m, hi)];
};
const winFaces = cabFaces.map((f) => inset(f, 0.1, 0.42, 0.86));
const lamps: Record<Light, P3> = { top: [-0.6, 0, 3.75], green: [1.1, 0.86, 2.0], red: [1.1, -0.86, 2.0], stern: [-4, 0, 1.4] };

export const FACE_COUNT = hullFaces.length + 1 + cabFaces.length * 2 + 1;

export const norm = (a: number) => ((a % 360) + 360) % 360;

export function viewOf(angle: number): View {
  const a = norm(angle);
  if (a <= AHEAD || a >= 360 - AHEAD) return 'ahead';
  if (a <= 112.5) return 'starboard';
  return a < 247.5 ? 'astern' : 'port';
}

export const lightsOf = (view: View): Record<Light, boolean> => ({
  top: view !== 'astern',
  green: view === 'ahead' || view === 'starboard',
  red: view === 'ahead' || view === 'port',
  stern: view === 'astern',
});

export function drawBoat(angle: number) {
  const t = (norm(angle) * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const [ct, st] = [Math.cos(TILT), Math.sin(TILT)];
  const flat = ([x, y, z]: P3): [number, number] => [
    Math.round((x * s - y * c) * SCALE * 10) / 10,
    Math.round((-z * ct + (x * c + y * s) * st) * SCALE * 10) / 10,
  ];
  const path = (f: P3[]) => `M${f.map((p) => flat(p).join(' ')).join('L')}Z`;
  // Senkrechte Flächen: vom Bootsinneren weg zeigende Normale entscheidet über
  // Sichtbarkeit und Helligkeit (Restlicht von rechts, wo der Himmel hell ist).
  const side = (f: P3[], tones: [number, number]) => {
    const mx = (f[0][0] + f[1][0]) / 2, my = (f[0][1] + f[1][1]) / 2;
    let [nx, ny] = [f[1][1] - f[0][1], f[0][0] - f[1][0]];
    if (nx * (mx - -0.2) + ny * my < 0) [nx, ny] = [-nx, -ny];
    const len = Math.hypot(nx, ny) || 1;
    const facing = (nx * c + ny * s) / len;
    const right = (nx * s - ny * c) / len;
    const l = tones[0] + tones[1] * (right * 0.5 + 0.5);
    return facing > 0.001 ? { d: path(f), fill: `hsl(222 38% ${l.toFixed(1)}%)` } : { d: '', fill: 'none' };
  };
  const mast = [flat([-0.6, 0, 2.5]), flat([-0.6, 0, 3.7])];
  return {
    faces: [
      ...hullFaces.map((f) => side(f, [9, 15])),
      { d: path(deck), fill: 'hsl(222 30% 27%)' },
      ...cabFaces.map((f) => side(f, [13, 15])),
      ...winFaces.map((f) => side(f, [6, 9])),
      { d: path(cabTop), fill: 'hsl(222 30% 31%)' },
    ],
    /** Halbe Breite des Schattens auf dem Wasser: schmal von vorn, breit von der Seite. */
    shade: Math.round(62 + 92 * Math.abs(s)),
    mast: `M${mast[0].join(' ')}L${mast[1].join(' ')}`,
    lamps: Object.fromEntries((Object.keys(lamps) as Light[]).map((k) => [k, flat(lamps[k])])) as Record<Light, [number, number]>,
  };
}
