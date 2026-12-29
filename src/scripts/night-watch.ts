/**
 * Ablauf der Nachtwache (NightWatch.astro): fragen, Manöver zeigen, auflösen,
 * auswerten, frei drehen. Alle Ansichten stehen im HTML ([data-step]); hier
 * werden nur Texte gesetzt und Ansichten umgeschaltet.
 */
import { ANSWER, FIRST_ROUNDS, type Round, type WatchText } from '../data/night-watch';
import { norm, viewOf, type View } from './night-boat';
import { createScene, into, line, out, soft, type Scene } from './night-scene';

const START_X: Record<View, number> = { port: 520, starboard: 280, ahead: 400, astern: 400 };
const GO_TO: Record<View, number> = { ahead: 0, starboard: 62, astern: 180, port: 298 };
const RANGE: Record<View, [number, number]> = { port: [270, 335], starboard: [25, 90], ahead: [0, 0], astern: [165, 195] };

/** Jede Lage einmal, dazu noch einmal Rot oder Grün, gemischt und mit neuen Winkeln. */
function deal(): Round[] {
  const views: View[] = ['port', 'starboard', 'ahead', 'astern', Math.random() < 0.5 ? 'port' : 'starboard'];
  for (let i = views.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [views[i], views[j]] = [views[j], views[i]]; }
  return views.map((v) => [v, RANGE[v][0] + Math.random() * (RANGE[v][1] - RANGE[v][0])]);
}

/**
 * Manöver nach der richtigen Antwort. Ein Schwenk des eigenen Boots nach rechts
 * schiebt die Welt nach links (yaw) und legt den Horizont schräg (roll).
 */
const steer: Record<View, (s: Scene, a: number) => void> = {
  port(s, a) {
    s.go({ yaw: 230, x: 300 }, 2650, soft); s.go({ roll: -6 }, 800, soft); s.go({ s: 1.4, a: a - 14 }, 2900, out);
    s.later(1300, () => s.go({ roll: 0 }, 1500, soft));
  },
  starboard(s, a) {
    s.go({ a: Math.max(20, a - 30), bank: 11 }, 1300, soft); s.go({ x: 262 }, 3000, soft); s.go({ s: 1.4 }, 2700, out);
    s.later(1300, () => s.go({ bank: 0 }, 1500, soft));
  },
  ahead(s) {
    s.go({ yaw: 200, x: 275 }, 2650, soft); s.go({ roll: -5 }, 800, soft); s.go({ a: -38, bank: 11 }, 2300, soft); s.go({ s: 1.45 }, 2900, out);
    s.later(2300, () => s.go({ roll: 0, bank: 0 }, 1400, soft));
  },
  astern(s, a) {
    s.go({ yaw: 120, x: 268 }, 2600, soft); s.go({ roll: -4 }, 800, soft); s.go({ s: 1.6, a: a - 34 }, 3200, soft);
    s.later(1300, () => s.go({ roll: 0 }, 1500, soft));
  },
};

export async function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const all = <T extends Element = HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const text = JSON.parse(root.dataset.text!) as WatchText;
  const box = $('[data-lookout]')!;
  const call = $('[data-call]')!;
  const live = $('[data-live]')!;
  const steps = all('[data-step]');
  const me = all<SVGGElement>('[data-me]');
  const range = $<HTMLInputElement>('[data-range]');
  const pause = $<HTMLButtonElement>('[data-pause]')!;

  let rounds = FIRST_ROUNDS[root.dataset.rounds === '5' ? 5 : 1];
  let at = 0;
  let results: boolean[] = [];
  let picked = false;
  /** Freies Drehen mitten in der Wache: Der Rückweg führt zur selben Runde. */
  let resume = false;
  /** Neues Boot an seinen Platz setzen; null, sobald es dort ist. */
  let place: (() => void) | null = null;

  const photo = new Image();
  photo.src = root.dataset.photo!;
  await photo.decode();
  const scene = createScene(box, $<HTMLCanvasElement>('[data-sea]')!, $<HTMLCanvasElement>('[data-ship]')!, photo, { x: START_X[rounds[0][0]], a: rounds[0][1] });

  const put = (sel: string, value: string) => all(sel).forEach((el) => { el.textContent = value; });
  const show = (name: string, focus = true) => {
    steps.forEach((s) => { s.hidden = s.dataset.step !== name; });
    root.dataset.at = name;
    if (focus) steps.find((s) => s.dataset.step === name)?.querySelector<HTMLElement>('[data-title]')?.focus({ preventScroll: true });
    if (focus) reveal();
  };
  const progress = (fresh = false) => {
    const n = Math.min(at + 1, rounds.length);
    all('[data-round]').forEach((li) => {
      const i = Number(li.dataset.round);
      li.classList.toggle('is-now', i === at && results[i] === undefined);
      li.classList.toggle('is-ok', results[i] === true);
      li.classList.toggle('is-no', results[i] === false);
      li.classList.toggle('is-new', fresh && i === at);
      li.querySelector('span')!.textContent = text.round.replace('{n}', String(i + 1)) + (results[i] === undefined ? '' : `: ${results[i] ? text.right : text.wrong}`);
    });
    put('[data-counter]', text.counter.replace('{n}', String(n)).replace('{total}', String(rounds.length)));
  };
  /** Am Handy kann das Bild beim Antippen schon halb aus dem Fenster sein. */
  const reveal = () => {
    const top = box.getBoundingClientRect().top;
    if (top < 56) box.scrollIntoView({ block: 'start', behavior: scene.quiet() ? 'auto' : 'smooth' });
  };

  function ask(first = false) {
    const [view, angle] = rounds[at];
    const c = text.cases[view];
    scene.fresh();
    picked = false;
    call.classList.remove('is-on');
    all('[data-answer]').forEach((b) => b.classList.remove('is-pick'));
    $('[data-answers]')!.classList.remove('is-done');
    place = first ? null : () => { place = null; scene.set({ x: START_X[view], s: 0.6, a: angle, yaw: 0, roll: 0, bank: 0, hull: 0 }); };
    // Es wird Nacht, das alte Boot verschwindet, dann tauchen neue Lichter auf.
    if (!first) scene.go({ lit: 0, hull: 0, lamp: 0, yaw: 0, roll: 0, bank: 0 }, 750, soft);
    scene.later(first ? 0 : 900, () => {
      place?.();
      scene.go({ lamp: 1 }, 1100, soft);
      scene.go({ s: 1.04 }, 11000, line);
    });
    put('[data-seen]', c.seen);
    put('[data-move]', c.move);
    progress();
    show('ask', !first);
  }

  function answer(button: HTMLElement) {
    if (picked) return;
    picked = true;
    const [view, angle] = rounds[at];
    const c = text.cases[view];
    const ok = button.dataset.answer === ANSWER[view];
    // Gefährlich nah wird es nur, wenn man Kurs hält, obwohl man ausweichen muss.
    const mild = button.dataset.answer !== 'hold';
    results[at] = ok;
    scene.fresh();
    place?.(); // geantwortet, bevor das neue Boot da war
    button.classList.add('is-pick');
    $('[data-answers]')!.classList.add('is-done');
    scene.later(330, () => {
      scene.go({ lit: 1 }, 1300, soft);
      scene.go({ hull: 1, lamp: 1 }, 700, soft);
      if (ok) steer[view](scene, angle);
      else {
        scene.go({ s: mild ? 1.75 : 2.25, x: 400 }, 720, into);
        scene.go({ bank: -9 }, 700, soft);
        scene.later(640, () => { scene.kick(mild ? 0.55 : 1); scene.go({ bank: 0 }, 1600, soft); });
        scene.later(1750, () => scene.go({ s: 1.35, x: view === 'port' ? 450 : view === 'starboard' ? 350 : 400 }, 2000, soft));
      }
      scene.later(ok ? 700 : 480, () => {
        call.textContent = ok ? text.clear : mild ? text.unclear : text.close;
        call.classList.add('is-on');
        scene.later(1700, () => call.classList.remove('is-on'));
      });
      const step = $('[data-step="reveal"]')!;
      step.classList.toggle('is-ok', ok);
      step.classList.toggle('is-no', !ok);
      put('[data-verdict]', ok ? c.ok : `${mild ? text.off : text.near} ${c.no}`);
      put('[data-rule]', c.rule);
      put('[data-memo]', c.memo);
      put('[data-from]', (ok && c.okFrom) || c.from);
      put('[data-next]', at === rounds.length - 1 ? text.result : text.next);
      progress(true);
      show('reveal');
    });
  }

  function finish() {
    const n = results.filter(Boolean).length;
    const [title, line2] = text.ends[n === 5 ? 2 : n >= 3 ? 1 : 0];
    scene.fresh();
    call.classList.remove('is-on');
    scene.go({ roll: 0, bank: 0 }, 600, soft);
    scene.go({ x: 400, s: 1.4 }, 2200, soft);
    scene.go({ a: scene.pose.a + 360 }, 9000, soft);
    put('[data-end-title]', title.replace('{n}', String(n)));
    put('[data-end-text]', `${line2} ${text.app}`);
    show('end');
  }

  /* ── Freies Drehen ── */
  let shown: View | null = null;
  const sync = () => {
    const a = scene.angle();
    me.forEach((g) => g.setAttribute('transform', `rotate(${a.toFixed(1)}) translate(0 -64) rotate(${(-a).toFixed(1)})`));
    if (!range || root.dataset.at !== 'free') return;
    // -180 und 180 sind dieselbe Ansicht: den Griff nicht ans andere Ende setzen.
    if (Math.abs(((norm(Number(range.value)) - a + 540) % 360) - 180) > 1.01) range.value = String(a > 180 ? a - 360 : a);
    const view = viewOf(a);
    if (view === shown) return;
    shown = view;
    const c = text.cases[view];
    put('[data-free-title]', c.title);
    put('[data-free-text]', c.short);
    range.setAttribute('aria-valuetext', `${c.title} ${c.short}`);
    all('[data-goto]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.goto === view)));
  };
  const announce = (view = viewOf(scene.angle())) => { const c = text.cases[view]; live.textContent = `${c.title} ${c.short}`; };
  function free() {
    if (root.dataset.at === 'ask' && picked) return; // Auflösung läuft schon an
    resume = root.dataset.at === 'ask';
    place = null;
    put('[data-step="free"] [data-again]', resume ? text.back : text.again);
    scene.fresh();
    shown = null;
    call.classList.remove('is-on');
    scene.set({ a: scene.angle() });
    scene.go({ lit: 1, hull: 1, lamp: 1, x: 400, s: 1.35, yaw: 0, roll: 0, bank: 0 }, 900, soft);
    root.dataset.at = 'free';
    sync();
    show('free');
  }
  const turnTo = (view: View) => {
    const by = ((GO_TO[view] - scene.angle() + 540) % 360) - 180;
    scene.fresh();
    scene.go({ a: scene.pose.a + by }, 1100, soft);
    scene.go({ bank: Math.max(-9, Math.min(9, -by / 14)) }, 350, soft);
    scene.later(500, () => scene.go({ bank: 0 }, 1300, soft));
    scene.later(1150, () => announce(view));
  };

  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    // Doppelklick auf „Nächstes Licht“: Der zweite Klick darf nicht schon antworten.
    if (b.dataset.answer) { if (e.detail < 2) answer(b); }
    else if (b.dataset.goto) turnTo(b.dataset.goto as View);
    else if ('next' in b.dataset) { at++; if (at < rounds.length) ask(); else finish(); }
    else if ('again' in b.dataset && resume && root.dataset.at === 'free') ask();
    else if ('again' in b.dataset) { rounds = deal(); at = 0; results = []; ask(); }
    else if ('free' in b.dataset) free();
    else if (b === pause) {
      const on = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(on));
      scene.pause(on);
    }
  });
  range?.addEventListener('input', () => { scene.hold(); scene.set({ a: Number(range.value) }); scene.release(); sync(); });
  range?.addEventListener('change', () => announce());

  // Ziehen am Bild; senkrechtes Wischen bleibt beim Scrollen (touch-action).
  let grab: { id: number; x: number; t: number } | null = null;
  box.addEventListener('pointerdown', (e) => {
    if (grab || root.dataset.at !== 'free' || e.button !== 0 || (e.target as Element).closest('button')) return;
    scene.fresh();
    scene.hold();
    scene.go({ bank: 0 }, 600, soft);
    grab = { id: e.pointerId, x: e.clientX, t: e.timeStamp };
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', (e) => {
    if (grab?.id !== e.pointerId) return;
    scene.turn(((e.clientX - grab.x) / box.clientWidth) * 270, e.timeStamp - grab.t);
    grab = { id: e.pointerId, x: e.clientX, t: e.timeStamp };
  });
  const letGo = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return;
    // Vor dem Loslassen stillgehalten: kein Schwung.
    scene.release(e.timeStamp - grab.t < 80);
    grab = null;
    scene.later(1200, () => announce());
  };
  box.addEventListener('pointerup', letGo);
  box.addEventListener('pointercancel', letGo);

  scene.onFrame(sync);
  root.dataset.ready = '';
  ask(true);
}
