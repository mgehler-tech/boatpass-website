/**
 * Lichter eines Motorboots je Blickrichtung (Nachtwache).
 *
 * Winkel = wo der Betrachter steht, vom Bug des Boots aus im Uhrzeigersinn:
 * 0 vorn, 90 Steuerbord, 180 achtern, 270 Backbord. Die Lichter folgen den
 * Sektoren nach KVR Regel 21: Topplicht 225°, Seitenlichter je 112,5°,
 * Hecklicht 135°.
 */
export type View = 'ahead' | 'starboard' | 'astern' | 'port';
export type Light = 'top' | 'green' | 'red' | 'stern';

/** Genau von vorn sieht man beide Seitenlichter; dafür etwas Spiel. */
const AHEAD = 6;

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
