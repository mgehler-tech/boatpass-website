/**
 * Szene der Nachtwache: Blick vom eigenen Bug auf ein anderes Motorboot.
 *
 * Zwei Ebenen: `sea` (WebGL) bewegt Wasser, Himmel und Lichtspiegelungen des
 * Fotos, `ship` (Canvas 2D) zeichnet Sterne, Boot, Schaum, Lampen und den
 * eigenen Bug. Alles rechnet in 800 × 600 Einheiten, der Horizont liegt bei
 * y = 273. Ohne WebGL malt Canvas 2D das stehende Foto.
 *
 * Es wird nur gezeichnet, solange die Szene im Bild ist. `quiet` (reduzierte
 * Bewegung oder Pause) hält Wellen und Schaukeln an; Zustände springen dann.
 */
import { lightsOf, norm, viewOf, type Light } from './night-boat';

type P3 = [number, number, number];
/** x, s: Ort und Größe des anderen Boots; a: Blickwinkel; bank: seine Krängung;
 *  lit: Nacht 0 bis Dämmerung 1; hull/lamp: Sichtbarkeit; yaw/roll: Drehung und Neigung des eigenen Boots. */
export interface Pose { x: number; s: number; a: number; bank: number; lit: number; hull: number; lamp: number; yaw: number; roll: number }
type Ease = (p: number) => number;

export const soft: Ease = (p) => p * p * (3 - 2 * p);
export const out: Ease = (p) => 1 - (1 - p) ** 3;
export const into: Ease = (p) => p ** 2.4;
export const line: Ease = (p) => p;

const rad = (d: number) => (d * Math.PI) / 180;
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Feste Zufallszahl je Teilchen und Merkmal. */
const dice = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

/* ── Bootsmodell (Meter: x voraus, y Steuerbord, z oben) ─────────────── */
const M = 30;
const CT = Math.cos(rad(7));
const ST = Math.sin(rad(7));
const SUN: P3 = [0.78, 0.28, 0.56];
const WHITE: P3 = [226, 232, 242], BLUE: P3 = [51, 102, 255], DECK: P3 = [186, 194, 208], GLASS: P3 = [26, 38, 66], CABIN: P3 = [240, 243, 248];
interface Face { f: P3[]; col: P3; mid: P3; glass?: boolean }

// Spanten: x, halbe Breite an Deck, Höhe an Deck, halbe Breite an der Wasserlinie.
const ribs = [[-4, 1.38, 1.2, 1.2], [-2, 1.5, 1.2, 1.32], [0, 1.5, 1.27, 1.3], [1.7, 1.36, 1.4, 1.05], [3, 1.04, 1.56, 0.68], [4.1, 0.58, 1.72, 0.3], [5.15, 0, 1.9, 0]];
const onRib = ([x, deckY, z, waterY]: number[], v: number, side: number): P3 => [x - (x > 0 ? x * 0.13 * (1 - v) : 0), side * (waterY + (deckY - waterY) * v), z * v];

const faces: Face[] = [];
const hullMid: P3 = [0, 0, 0.6];
for (const side of [-1, 1]) for (let i = 0; i < ribs.length - 1; i++) for (const [lo, hi, col] of [[0, 0.62, WHITE], [0.62, 0.8, BLUE], [0.8, 1, WHITE]] as [number, number, P3][]) {
  faces.push({ f: [onRib(ribs[i], lo, side), onRib(ribs[i + 1], lo, side), onRib(ribs[i + 1], hi, side), onRib(ribs[i], hi, side)], col, mid: hullMid });
}
faces.push({ f: [onRib(ribs[0], 0, -1), onRib(ribs[0], 0, 1), onRib(ribs[0], 1, 1), onRib(ribs[0], 1, -1)], col: WHITE, mid: hullMid });
faces.push({ f: [...ribs.map((r) => onRib(r, 1, 1)), ...ribs.slice(0, -1).reverse().map((r) => onRib(r, 1, -1))], col: DECK, mid: [0, 0, 0.2] });
{
  const low: P3[] = [[2.1, 0.82, 1.42], [-1.8, 1, 1.22], [-1.8, -1, 1.22], [2.1, -0.82, 1.42]];
  const top: P3[] = [[0.75, 0.7, 2.6], [-2, 0.82, 2.52], [-2, -0.82, 2.52], [0.75, -0.7, 2.6]];
  const mid: P3 = [-0.3, 0, 1.6];
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const at = (u: number, v: number) => mix(mix(low[i], low[j], u), mix(top[i], top[j], u), v);
    faces.push({ f: [low[i], low[j], top[j], top[i]], col: CABIN, mid });
    faces.push({ f: [at(0.07, 0.4), at(0.93, 0.4), at(0.93, 0.88), at(0.07, 0.88)], col: GLASS, mid, glass: true });
  }
  faces.push({ f: top, col: CABIN, mid });
}
/** Reling je Seite: Stützen als [Fuß, Kopf]. */
const rails = [-1, 1].map((side) => [[1.7, 1.3, 1.4, 0.3], [3, 1, 1.56, 0.62], [4.1, 0.56, 1.72, 0.68], [5.2, 0, 1.9, 0.7]].map(([x, y, z, h]): [P3, P3] => [[x, side * y, z], [x, side * y, z + h]]));

const LAMPS: Record<Light, { at: P3; rgb: P3 }> = {
  top: { at: [-0.6, 0, 3.75], rgb: [255, 240, 200] },
  green: { at: [1.1, 0.86, 2.05], rgb: [38, 232, 140] },
  red: { at: [1.1, -0.86, 2.05], rgb: [255, 62, 62] },
  stern: { at: [-4.02, 0, 1.4], rgb: [255, 240, 200] },
};
const LIGHTS = Object.keys(LAMPS) as Light[];

const flat = ([r, d, u]: P3): [number, number] => [r * M, (-u * CT + d * ST) * M];

function paintBoat(g: CanvasRenderingContext2D, to: (p: P3) => P3, mirror: boolean) {
  const put = (p: P3): P3 => { const v = to(p); return mirror ? [v[0], v[1], -v[2]] : v; };
  const trace = (pts: P3[]) => { g.beginPath(); pts.forEach((p, i) => { const [x, y] = flat(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); };
  g.lineJoin = g.lineCap = 'round';
  for (const { f, col, mid, glass } of faces) {
    const v = f.map(to);
    let n = cross(sub(v[1], v[0]), sub(v[2], v[0]));
    if (Math.hypot(...n) < 1e-6) n = cross(sub(v[2], v[0]), sub(v[3], v[0]));
    // Die Normale zeigt von der Mitte des Körpers weg, sonst umdrehen.
    const len = (Math.hypot(...n) || 1) * (dot(n, sub(v[0], to(mid))) < 0 ? -1 : 1);
    n = [n[0] / len, n[1] / len, n[2] / len];
    if (n[1] * CT + n[2] * ST <= 0) continue;
    const sun = Math.max(0, dot(n, SUN));
    const sky = 0.5 + 0.5 * n[2];
    const l = [0.3 + 0.16 * sky + 0.5 * sun, 0.35 + 0.18 * sky + 0.36 * sun, 0.46 + 0.22 * sky + 0.24 * sun];
    g.fillStyle = g.strokeStyle = `rgb(${col.map((k, i) => Math.min(255, k * l[i] + (glass ? sun * [70, 44, 30][i] : 0)) | 0).join()})`;
    trace(mirror ? f.map(put) : v);
    g.closePath();
    g.fill();
    g.lineWidth = 0.7;
    g.stroke();
  }
  g.strokeStyle = '#B9C4DA';
  if (!mirror) for (const rail of rails) {
    g.lineWidth = 1.3;
    trace(rail.map(([, head]) => put(head)));
    g.stroke();
    for (const post of rail) { trace(post.map(put)); g.stroke(); }
  }
  g.lineWidth = 3;
  trace([put([-0.6, 0, 2.5]), put([-0.6, 0, 3.7])]);
  g.stroke();
}

/* ── Wasser ──────────────────────────────────────────────────────────── */
const HORIZON = 273;
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R;uniform float T,lit,yaw,roll,pitch;uniform vec4 L[4];uniform vec3 C[4];uniform sampler2D I;
void main(){
  vec2 q=vec2(gl_FragCoord.x/R.x*800.,600.-gl_FragCoord.y/R.y*600.)-vec2(400.,300.);
  float c=cos(roll),s=sin(roll);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y)+vec2(400.,300.);q.y-=pitch;
  float d=max(q.y-273.,0.)/327.,w=0.,w2=0.;vec2 o=vec2(0.);
  if(q.y>273.){
    float z=1./(d+.045),X=(q.x+yaw-400.)*z*.011,k=smoothstep(0.,.16,d);
    w=(sin(z*4.6+X*1.3+T*1.5)+.6*sin(z*8.3-X*2.2+T*2.2)+.45*sin(z*2.6+X*3.4-T*1.1))*k;
    w2=(sin(z*6.1-X*1.7+T*1.8)+.5*sin(z*11.+X*4.1+T*2.7))*k;
    float rip=(sin(z*17.+X*6.+T*3.1)+sin(z*23.-X*8.-T*2.6))*k;
    o=vec2(w2*(1.2+2.6*d)+rip*.8*d,w*(1.3+3.6*d)+rip*1.1*d);
  }else o.x=sin(T*.025)*60.*(273.-q.y)/273.;
  float y=q.y>273.?max(q.y+o.y,274.):q.y;
  vec2 uv=vec2(.28+.72*(q.x+yaw+o.x)/800.,.02+.96*y/600.);uv.x=1.-abs(1.-uv.x);
  vec3 col=texture2D(I,uv).rgb;
  col+=vec3(.5,.4,.38)*pow(clamp(w*.42,0.,1.),4.)*d*.5*lit;
  float hz=exp(-abs(q.y-273.)/90.);
  vec3 night=col*.085+vec3(.010,.020,.058)+vec3(.012,.028,.062)*hz+vec3(.018,.03,.06)*pow(clamp(w*.45,0.,1.),3.)*d;
  col=mix(night,col*1.04,lit);
  for(int i=0;i<4;i++){
    float dy=q.y-L[i].y;if(dy<0.||L[i].z<.01)continue;
    float k=L[i].w,wd=(3.5+dy*.075)*k,dx=q.x-L[i].x+w2*(1.5+dy*.05)*k;
    float g=smoothstep(-.35,.95,sin(dy*.5/k+T*3.2+w*1.6)+.55*sin(dy*.23/k-T*1.9+dx*.12));
    col+=C[i]*exp(-dx*dx/(wd*wd))*g*exp(-dy/(82.*k))*min(1.,dy/5.)*L[i].z*mix(1.,.72,lit);
  }
  gl_FragColor=vec4(col,1.);
}`;

function openWater(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as [number, string][]) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = Object.fromEntries(['R', 'T', 'lit', 'yaw', 'roll', 'pitch', 'L', 'C'].map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.uniform3fv(u.C, LIGHTS.flatMap((n) => LAMPS[n].rgb.map((v) => v / 255)));
  return (t: number, pose: Pose, roll: number, pitch: number, lamps: number[]) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.R, canvas.width, canvas.height);
    gl.uniform1f(u.T, t);
    gl.uniform1f(u.lit, pose.lit);
    gl.uniform1f(u.yaw, pose.yaw);
    gl.uniform1f(u.roll, roll);
    gl.uniform1f(u.pitch, pitch);
    gl.uniform4fv(u.L, lamps);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/* ── Szene ───────────────────────────────────────────────────────────── */
const glowSprite = (stops: [number, string][]) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([p, col]) => fill.addColorStop(p, col));
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  return c;
};
const STARS = Array.from({ length: 80 }, (_, i) => ({ x: ((i * 197.3) % 1100) - 40, y: (i * i * 31.7 + i * 53) % 245, r: [0.7, 1, 1.5][i % 3], f: i * 1.7 }));
type Curve = [number, number][];
const DECK_EDGE: Curve = [[400, 532], [376, 562], [318, 596], [262, 650]];
const RAIL_EDGE: Curve = [[400, 494], [368, 524], [290, 560], [222, 640]];
const onCurve = (p: Curve, u: number): [number, number] => {
  const w = [(1 - u) ** 3, 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u * u, u ** 3];
  return [p.reduce((n, q, i) => n + q[0] * w[i], 0), p.reduce((n, q, i) => n + q[1] * w[i], 0)];
};

export type Scene = ReturnType<typeof createScene>;

export function createScene(box: HTMLElement, sea: HTMLCanvasElement, ship: HTMLCanvasElement, photo: HTMLImageElement, start: Partial<Pose>) {
  const pose: Pose = { x: 400, s: 0.6, a: 0, bank: 0, lit: 0, hull: 0, lamp: 1, yaw: 0, roll: 0, ...start };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  const quiet = () => paused || reduced.matches;

  const g = ship.getContext('2d')!;
  const buf = document.createElement('canvas');
  const bg = buf.getContext('2d')!;
  let water: ReturnType<typeof openWater> = null;
  try { water = openWater(sea, photo); } catch { /* Canvas 2D übernimmt */ }
  sea.hidden = !water;
  sea.addEventListener('webglcontextlost', () => { water = null; sea.hidden = true; wake(); });

  const puff = glowSprite([[0, 'rgba(234,241,255,1)'], [0.35, 'rgba(234,241,255,.7)'], [1, 'rgba(234,241,255,0)']]);
  const glow = Object.fromEntries(LIGHTS.map((n) => [n, glowSprite(([[0, 1], [0.07, 0.75], [0.18, 0.32], [0.45, 0.09], [1, 0]] as [number, number][]).map(([p, a]) => [p, `rgba(${LAMPS[n].rgb.join()},${a})`]))])) as Record<Light, HTMLCanvasElement>;
  const shine = Object.fromEntries(LIGHTS.map((n) => [n, lightsOf(viewOf(pose.a))[n] ? 1 : 0])) as Record<Light, number>;

  /* Bewegungen: je Größe höchstens eine; die Uhr läuft nur, wenn gezeichnet wird. */
  const moves = new Map<keyof Pose, { from: number; to: number; t: number; dur: number; ease: Ease }>();
  let clock = 0;
  let token = 0;
  let spin = 0;
  let held = false;
  let kickAt = -99;
  let kickAmp = 0;
  let raf = 0;
  let last = 0;
  let visible = true;
  let onFrame = () => {};

  const keys = (o: Partial<Pose>) => Object.keys(o) as (keyof Pose)[];
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const set = (o: Partial<Pose>) => { for (const k of keys(o)) { moves.delete(k); pose[k] = o[k]!; } wake(); };
  const go = (o: Partial<Pose>, ms: number, ease: Ease = out) => {
    if (quiet()) return set(o);
    for (const k of keys(o)) moves.set(k, { from: pose[k], to: o[k]!, t: clock, dur: ms / 1000, ease });
    wake();
  };
  const finishMoves = () => { for (const [k, m] of moves) pose[k] = m.to; moves.clear(); spin = 0; };
  /** Später im selben Ablauf; ein neuer Ablauf (`fresh`) verwirft Ausstehendes. */
  const later = (ms: number, f: () => void) => {
    const mine = token;
    if (quiet()) f();
    else window.setTimeout(() => { if (mine === token) f(); }, ms);
  };

  /** Modellpunkt → [rechts, zum Betrachter, oben], mit Krängung und Stampfen. */
  const poseOf = (t: number, calm: boolean) => {
    const sway = calm ? 0 : 1;
    const a = rad(pose.a);
    const b = rad(pose.bank + sway * (2.4 * Math.sin(t * 1.15) + 1.1 * Math.sin(t * 1.9 + 1)));
    const n = rad(1.2 + sway * (1.5 * Math.sin(t * 0.95 + 0.6) + 0.7 * Math.sin(t * 1.7)));
    const h = sway * 0.07 * Math.sin(t * 1.3);
    const [c, s, cb, sb, cn, sn] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(n), Math.sin(n)];
    return ([x, y, z]: P3): P3 => {
      const y1 = y * cb + z * sb;
      const z1 = z * cb - y * sb;
      const x2 = x * cn - z1 * sn;
      return [x2 * s - y1 * c, x2 * c + y1 * s, z1 * cn + x * sn + h];
    };
  };

  function draw(t: number) {
    if (!ship.width) return;
    const calm = quiet();
    const k = ship.width / 800;
    const tau = t - kickAt;
    const shock = !calm && tau > 0 && tau < 4 ? kickAmp * Math.exp(-1.7 * tau) : 0;
    const roll = rad(pose.roll + (calm ? 0 : 0.55 * Math.sin(t * 0.8) + 0.3 * Math.sin(t * 1.33)) + shock * 6 * Math.sin(tau * 6.2));
    const pitch = (calm ? 0 : 2.6 * Math.sin(t * 0.9 + 0.5) + 1.3 * Math.sin(t * 1.6)) + shock * 24 * Math.sin(tau * 7.4);
    const to = poseOf(t, calm);
    const base = HORIZON + 120 * pose.s;
    const on = lightsOf(viewOf(pose.a));
    const lamps = LIGHTS.map((n) => {
      shine[n] += ((on[n] ? 1 : 0) - shine[n]) * (calm ? 1 : 0.14);
      return { n, q: flat(to(LAMPS[n].at)), i: shine[n] * pose.lamp };
    });
    const world = (c: CanvasRenderingContext2D) => { c.setTransform(k, 0, 0, k, 0, 0); c.translate(400, 300); c.rotate(roll); c.translate(-400, -300 + pitch); };
    const atBoat = (c: CanvasRenderingContext2D) => { world(c); c.translate(pose.x, base); c.scale(pose.s, pose.s); };
    const plain = (c: CanvasRenderingContext2D) => c.setTransform(1, 0, 0, 1, 0, 0);
    const dab = (x: number, y: number, rx: number, ry: number, a: number) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(puff, x - rx, y - ry, rx * 2, ry * 2); };

    plain(g);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, ship.width, ship.height);
    if (water) water(calm ? 3 : t, pose, roll, pitch, lamps.flatMap(({ q, i }) => [pose.x + q[0] * pose.s, base + 12 * pose.s, i, Math.max(0.7, pose.s)]));
    else {
      // Foto wie im Shader: gleicher Ausschnitt, rechts gespiegelt fortgesetzt.
      world(g);
      g.drawImage(photo, -311 - pose.yaw, -12.5, 1111, 625);
      g.translate(1911 - pose.yaw, 0);
      g.scale(-1, 1);
      g.drawImage(photo, 0, -12.5, 1111, 625);
      plain(g);
      g.fillStyle = `rgba(4,9,24,${0.9 * (1 - pose.lit)})`;
      g.fillRect(0, 0, ship.width, ship.height);
    }

    world(g);
    if (pose.lit < 0.98) {
      g.fillStyle = '#DCE6FF';
      for (const { x, y, r, f } of STARS) {
        g.globalAlpha = (1 - pose.lit) * (0.5 + (calm ? 0 : 0.35 * Math.sin(t * 1.6 + f))) * (y > 200 ? 0.4 : 0.85);
        g.beginPath();
        g.arc(x - pose.yaw * 0.97, y, r, 0, 7);
        g.fill();
      }
    }

    if (pose.hull > 0.01) {
      // Spiegelbild: gespiegelter Rumpf, in Streifen vom Wasser verzogen.
      plain(bg);
      bg.clearRect(0, 0, buf.width, buf.height);
      atBoat(bg);
      paintBoat(bg, to, true);
      plain(g);
      const y0 = Math.max(0, ((base - 25 * pose.s) * k) | 0);
      const depth = 170 * pose.s * k;
      const step = Math.max(2, (2.4 * k) | 0);
      for (let y = y0; y < Math.min(buf.height - step, y0 + depth); y += step) {
        const f = (y - y0) / depth;
        const slip = calm ? 0 : (Math.sin(((y / k) * 0.33) / pose.s + t * 3.1) * 5 + Math.sin((y / k) * 0.13 - t * 2) * 4) * f * pose.s * k + Math.sin((y / k) * 0.5 + t * 2.4) * 1.2 * k;
        g.globalAlpha = pose.hull * 0.42 * (1 - f) ** 1.4;
        g.drawImage(buf, 0, y, buf.width, step, slip, y, buf.width, step);
      }
      // Bugwelle und Kielwasser: jedes Teilchen wandert am Rumpf entlang nach achtern.
      const foam = (near: boolean) => {
        atBoat(g);
        for (let i = 0; i < 260; i++) {
          const side = i % 2 ? 1 : -1;
          const stern = i % 5 < 2;
          const life = ((calm ? 0 : t * 0.42) + dice(i, 1)) % 1;
          const r = dice(i, 2);
          const x = stern ? -3.9 - life * 7.5 : 4.4 - life * 8.5;
          const y = stern ? side * r * (0.9 + life * 1.5) : side * (0.12 + 1.75 * Math.min(1, life * 1.5) ** 0.8 + life * 1.5 + r * 0.22);
          const v = to([x, y, stern ? 0 : 0.4 * Math.max(0, 1 - life * 5) * (r + 0.3)]);
          if ((v[1] > 0 && !stern) !== near) continue;
          const q = flat(v);
          dab(q[0], q[1], (4 + life * 13) * (0.5 + r), (1.7 + life * 2.4) * (0.6 + dice(i, 3) * 0.8), pose.hull * Math.min(1, life * 12) * (1 - life) ** 1.5 * (stern ? 0.34 : 0.42));
        }
      };
      foam(false);
      plain(bg);
      bg.clearRect(0, 0, buf.width, buf.height);
      atBoat(bg);
      paintBoat(bg, to, false);
      plain(g);
      g.globalAlpha = pose.hull;
      g.drawImage(buf, 0, 0);
      foam(true);
    }

    atBoat(g);
    g.globalCompositeOperation = 'lighter';
    const big = 1 / Math.sqrt(pose.s);
    for (const { n, q, i } of lamps) {
      if (i < 0.01) continue;
      const r = 50 * big * (1 + (calm ? 0 : 0.06 * Math.sin(t * 2.3 + LAMPS[n].at[0]))) * (1 - 0.22 * pose.lit);
      g.globalAlpha = i;
      g.drawImage(glow[n], q[0] - r, q[1] - r, r * 2, r * 2);
      g.fillStyle = `rgb(${LAMPS[n].rgb.map((v) => Math.min(255, v + 95)).join()})`;
      g.beginPath();
      g.arc(q[0], q[1], 4 * big, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';

    // Eigener Bug: fest am Bild, die Welt neigt sich dahinter.
    g.setTransform(k, 0, 0, k, 0, 0);
    g.translate(0, -pitch * 0.25);
    g.globalAlpha = 1;
    const tone = (night: P3, dusk: P3) => `rgb(${night.map((v, i) => (v + (dusk[i] - v) * pose.lit) | 0).join()})`;
    const flip = (p: [number, number], m: number): [number, number] => [m * (p[0] - 400) + 400, p[1]];
    const edge = (c: Curve, m: number) => g.bezierCurveTo(...flip(c[1], m), ...flip(c[2], m), ...flip(c[3], m));
    for (const m of [1, -1]) {
      g.fillStyle = m > 0 ? tone([5, 9, 22], [44, 58, 96]) : tone([7, 12, 28], [66, 78, 116]);
      g.beginPath();
      g.moveTo(400, 532);
      edge(DECK_EDGE, m);
      g.lineTo(400, 650);
      g.fill();
    }
    g.strokeStyle = tone([26, 38, 72], [176, 190, 222]);
    g.lineCap = 'round';
    for (const m of [1, -1]) {
      g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(400, 532); edge(DECK_EDGE, m); g.stroke();
      g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(400, 494); edge(RAIL_EDGE, m); g.stroke();
      g.lineWidth = 2.4;
      g.beginPath();
      for (const u of [0, 0.34, 0.62, 0.84]) { g.moveTo(...flip(onCurve(DECK_EDGE, u), m)); g.lineTo(...flip(onCurve(RAIL_EDGE, u * 0.96), m)); }
      g.stroke();
    }

    // Gischt beim Beinahe-Zusammenstoß.
    if (shock > 0.01 && tau < 1.6) for (let i = 0; i < 170; i++) {
      const u = dice(i, 4) - 0.5;
      const v = dice(i, 5);
      const z = 1.5 + 7 * dice(i, 7) ** 3 + tau * 5;
      dab(400 + (u < 0 ? -1 : 1) * (50 + 130 * dice(i, 6)) + u * 520 * tau, 600 - (120 + 430 * v * v) * tau + 560 * tau * tau, z, z * 1.35, (0.8 - tau * 0.62) * kickAmp * (0.35 + 0.65 * v));
    }
  }

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    for (const [key, m] of moves) {
      const p = Math.min(1, (clock - m.t) / m.dur);
      pose[key] = m.from + (m.to - m.from) * m.ease(p);
      if (p >= 1) moves.delete(key);
    }
    if (Math.abs(spin) > 1 && !held) { pose.a += spin * dt; spin *= Math.exp(-2.4 * dt); }
    draw(clock);
    onFrame();
    if (visible && !quiet()) raf = requestAnimationFrame(frame);
  }

  const size = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    const r = Math.min(window.devicePixelRatio || 1, 2);
    ship.width = buf.width = Math.round(w * r);
    ship.height = buf.height = Math.round(h * r);
    // Das Wasser ist weich; mehr als 1,5-fache Auflösung sieht man nicht.
    sea.width = Math.round(w * Math.min(r, 1.5));
    sea.height = Math.round(h * Math.min(r, 1.5));
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (w) draw(clock);
    wake();
  };
  size();
  new ResizeObserver(size).observe(box);
  new IntersectionObserver((seen) => { visible = seen[seen.length - 1].isIntersecting; if (visible) wake(); }).observe(box);
  reduced.addEventListener('change', () => { finishMoves(); wake(); });

  return {
    pose, set, go, later, quiet,
    /** Neuer Ablauf: ausstehende Schritte des alten verfallen. */
    fresh: () => { token++; spin = 0; },
    kick: (amp: number) => { if (!quiet()) { kickAt = clock; kickAmp = amp; } },
    /** Ziehen: Winkel direkt setzen, beim Loslassen mit Schwung weiterdrehen. */
    hold: () => { moves.delete('a'); spin = 0; held = true; },
    turn: (by: number, dt: number) => { pose.a += by; spin = quiet() ? 0 : spin * 0.6 + (by / Math.max(1, dt)) * 400; wake(); },
    release: (fling = false) => { held = false; spin = fling ? Math.max(-540, Math.min(540, spin)) : 0; wake(); },
    pause: (on: boolean) => { paused = on; if (on) finishMoves(); wake(); },
    onFrame: (f: () => void) => { onFrame = f; },
    angle: () => norm(pose.a),
  };
}
