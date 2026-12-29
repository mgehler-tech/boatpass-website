/**
 * Bewegung der Startseite.
 *
 * GSAP ist das einzige Animationssystem, Lenis die einzige Smooth-Scroll-
 * Engine (Locomotive wurde bewusst nicht genommen: Lenis lässt das native
 * Scrollen – und damit position:sticky im Lernweg – unangetastet und
 * koppelt sich direkt an ScrollTrigger). Three.js gibt es nicht: Die
 * Geschichte tragen echte App-Screens, eine WebGL-Szene wäre hier nur Deko.
 *
 * Der Hero-Auftakt ist reines CSS (HomeHero.astro), damit Text und Handy
 * ab dem ersten Paint stehen und nicht auf dieses Bundle warten.
 *
 * Reduzierte Bewegung / Skript-Sicherung (HomeBoot) → kein Lenis, keine
 * Scrubs, keine Startzustände; der Lernweg schaltet trotzdem zwischen den
 * Etappen um, nur ohne Übergänge.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const motion =
  root.classList.contains('h-motion') &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

let lenis: Lenis | null = null;

/* ── Lernweg: aktive Etappe, Screen-Wechsel ──────────────────────────── */
function initJourney() {
  const grid = document.querySelector<HTMLElement>('[data-journey]');
  if (!grid) return;
  const steps = Array.from(grid.querySelectorAll<HTMLElement>('[data-journey-step]'));
  const screens = Array.from(grid.querySelectorAll<HTMLElement>('[data-journey-screen]'));
  if (!steps.length) return;

  const chips = Array.from(grid.querySelectorAll<HTMLButtonElement>('[data-journey-chip]'));
  const inlines = Array.from(grid.querySelectorAll<HTMLElement>('[data-journey-inline]'));
  // Deckel über den Balken der Screens (JourneyLive), schalten mit dem Screen um.
  const live = Array.from(grid.querySelectorAll<HTMLElement>('[data-journey-live]'));
  const liveInline = Array.from(grid.querySelectorAll<HTMLElement>('[data-journey-live-inline]'));
  const desktop = window.matchMedia('(min-width: 1024px)');
  const idOf = (i: number, k: number) => `${i}-${k}`;
  // Schild über dem Handy: Nummer der Etappe und Name des Screens.
  const now = grid.querySelector<HTMLElement>('[data-journey-now]');
  const nowNum = grid.querySelector<HTMLElement>('[data-journey-now-num]');
  const nowName = grid.querySelector<HTMLElement>('[data-journey-now-name]');

  // Die Bühne gibt es nur am Desktop. Dort den ersten Screen jeder Etappe
  // vorab laden, die übrigen erst, wenn ihre Etappe aktiv wird – sonst wischt
  // beim Wechsel womöglich ein noch leeres Bild herein.
  const preload = (match: (id: string) => boolean) => {
    if (!desktop.matches) return;
    screens.forEach((img) => {
      if (img instanceof HTMLImageElement && match(img.dataset.journeyScreen ?? '')) img.loading = 'eager';
    });
  };
  preload((id) => id.endsWith('-0'));

  let current = -1;
  let shown = '';
  let prevTimer = 0;
  // Unter 1024 px zeigt jede Karte zuerst den Screen, der die Etappe am besten erklärt.
  const selected = steps.map((s) => (desktop.matches ? 0 : Number(s.dataset.mobileScreen ?? 0)));

  // Gedrückt ist nur, was man sieht: am Desktop ein einziger Chip (es gibt nur
  // ein Handy), darunter einer je Karte (jede hat ihr eigenes).
  const syncChips = () => chips.forEach((c) => {
    const [i, k] = (c.dataset.journeyChip ?? '').split('-').map(Number);
    const mobile = 'picked' in steps[i].dataset ? selected[i] : Number(steps[i].dataset.mobileScreen ?? 0);
    const on = desktop.matches ? i === current && k === selected[i] : k === mobile;
    c.setAttribute('aria-pressed', String(on));
  });
  desktop.addEventListener('change', syncChips);

  const label = (i: number, id: string) => {
    if (!now || !nowNum || !nowName) return;
    nowNum.textContent = String(i + 1);
    nowName.textContent = chips.find((c) => c.dataset.journeyChip === id)?.textContent?.trim() ?? '';
    if (motion && shown) now.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  };

  // Zeigt Screen k der Etappe i: auf der Bühne (Wisch), im Handy der Etappe
  // (Blende, unter 1024px) und am gedrückten Chip.
  const show = (i: number, k: number) => {
    selected[i] = k;
    const id = idOf(i, k);
    syncChips();
    inlines.forEach((el) => {
      const cid = el.dataset.journeyInline ?? '';
      if (!cid.startsWith(`${i}-`)) return;
      el.classList.toggle('is-active', cid === id);
      // Unsichtbare Screens laden träge; der gewählte soll sofort kommen.
      if (cid === id && el instanceof HTMLImageElement) el.loading = 'eager';
    });
    liveInline.forEach((el) => {
      const cid = el.dataset.journeyLiveInline ?? '';
      if (cid.startsWith(`${i}-`)) el.classList.toggle('is-active', cid === id);
    });
    if (i !== current || id === shown) return;

    // Der alte Screen bleibt unter dem neuen stehen, bis dessen Wisch-
    // Übergang (clip-path, CSS) fertig ist – sonst blitzt der Grund durch.
    window.clearTimeout(prevTimer);
    screens.forEach((s) => {
      const sid = s.dataset.journeyScreen;
      s.classList.toggle('is-prev', sid === shown);
      s.classList.toggle('is-active', sid === id);
    });
    live.forEach((el) => el.classList.toggle('is-active', el.dataset.journeyLive === id));
    label(i, id);
    shown = id;
    prevTimer = window.setTimeout(() => screens.forEach((s) => s.classList.remove('is-prev')), 950);
  };

  const activate = (i: number) => {
    if (i < 0 || i === current) return;
    current = i;

    steps.forEach((step, j) => step.classList.toggle('is-active', j === i));

    preload((id) => id.startsWith(`${i}-`));
    show(i, selected[i]);
  };

  // Etappe auf der Leselinie. Ein Chip darf eine andere zeigen; nach einem Stück
  // Scrollen gilt wieder die Leselinie, sonst passten Text und Handy nicht zusammen.
  let reading = 0;
  let heldAt = 0;
  const release = () => {
    if (Math.abs(window.scrollY - heldAt) < 120) return;
    window.removeEventListener('scroll', release);
    activate(reading);
  };

  chips.forEach((chip) => {
    const [i, k] = (chip.dataset.journeyChip ?? '').split('-').map(Number);
    chip.addEventListener('click', () => {
      // Am Desktop zeigt die Bühne die Etappe des gedrückten Chips.
      if (desktop.matches) {
        activate(i);
        heldAt = window.scrollY;
        window.addEventListener('scroll', release, { passive: true });
      } else steps[i].dataset.picked = '';
      show(i, k);
      if (!desktop.matches) chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  });

  // Aktiv ist die Etappe auf der Leselinie im oberen Drittel: In der Mitte
  // schaltete das Handy um, während oben noch die ganze vorige Etappe stand.
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        reading = steps.indexOf(e.target as HTMLElement);
        window.removeEventListener('scroll', release);
        activate(reading);
      });
    },
    { rootMargin: '-37% 0px -63% 0px' },
  );
  steps.forEach((s) => io.observe(s));
  activate(0);
  if (!desktop.matches) selected.forEach((k, i) => show(i, k));
}

/* ── Lernweg unter 1024 px: Punkte zur Wischreihe ─────────────────────── */
function initJourneyRow() {
  const row = document.querySelector<HTMLElement>('.hj-steps');
  const dots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hj-dot]'));
  if (!row || !dots.length) return;
  const cards = Array.from(row.children) as HTMLElement[];
  const small = window.matchMedia('(max-width: 1023.98px)');
  // Nur als Wischreihe ein Tab-Stopp (WCAG 2.1.1); am Desktop stehen alle Etappen da.
  const sync = () => {
    if (small.matches) {
      row.tabIndex = 0;
      row.setAttribute('aria-label', row.dataset.rowLabel ?? '');
    } else {
      row.removeAttribute('tabindex');
      row.removeAttribute('aria-label');
    }
  };
  sync();
  small.addEventListener('change', sync);
  const mark = () => {
    const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    let on = 0;
    cards.forEach((c, i) => { if (c.offsetLeft - row.offsetLeft - row.scrollLeft < row.clientWidth * 0.4) on = i; });
    if (end) on = cards.length - 1;
    dots.forEach((d, i) => (i === on ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  };
  let queued = false;
  row.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  }, { passive: true });
  dots.forEach((d, i) => d.addEventListener('click', () => {
    const c = cards[i];
    row.scrollTo({ left: c.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: motion ? 'smooth' : 'auto' });
  }));
}

/* ── Belebte Screens: Balken füllen sich erst, wenn das Handy im Bild steht ── */
function initJourneyLive() {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const step = e.target.closest('.hj-step');
      if (step) step.classList.add('is-seen');
      else e.target.classList.add('hj-seen');
    }),
    { threshold: 0.4 },
  );
  document.querySelectorAll('.hj-shot, .hj-phone').forEach((el) => io.observe(el));
}

/* ── Einblenden beim Scrollen ─────────────────────────────────────────────
   Inhalte heben sich dezent an.
   IntersectionObserver statt ScrollTrigger: Er meldet für jedes Element
   sofort den Ausgangszustand. Was beim Laden schon oberhalb liegt (Sprung
   per #pricing aus dem Menü, wiederhergestellte Scrollposition), steht
   damit sofort da, statt unsichtbar zu bleiben. */
function initReveals() {
  const items = gsap.utils.toArray<HTMLElement>('.home [data-reveal]');

  gsap.set(items, { opacity: 0, y: 20 });

  const show = (el: HTMLElement, instant: boolean, delay: number) => {
    const to: gsap.TweenVars = { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' };
    if (instant) gsap.set(el, { ...to, duration: 0 });
    else gsap.to(el, { ...to, delay });
  };

  const io = new IntersectionObserver(
    (entries) => {
      let n = 0;
      entries
        .filter((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        .forEach((e) => {
          io.unobserve(e.target);
          const passed = !e.isIntersecting;
          show(e.target as HTMLElement, passed, passed ? 0 : Math.min(n++, 6) * 0.07);
        });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((el) => io.observe(el));
}

/* ── Hero: Kamerafahrt beim Herausscrollen ───────────────────────────────
   Nur am Desktop (darunter ist das Band kurz und scrollt nativ). Das Bild
   läuft etwas langsamer als die Seite und die Kamera fährt dabei leicht aufs
   Wasser zu (Zoom um den Horizont). Kein zusätzlicher Scrollweg: Die Fahrt
   passiert, während der Hero ohnehin aus dem Bild scrollt. Das Gerät bewegt
   sich nicht mit – es steht „im Wasser". Fotos und Videos haben 12 % Überhang
   (HeroPhoto); der Zoom vergrößert die Fläche zusätzlich, es blitzt also nie
   ein Rand durch. */
function initHeroParallax() {
  const hero = document.querySelector<HTMLElement>('.hh');
  // Die ganze Medienebene (alle Szenen, Fotos wie spätere Videos aus
  // hero-stage.ts) wandert gemeinsam; sichtbar ist immer nur eine Szene.
  const media = hero?.querySelector<HTMLElement>('.hh-media');
  if (!hero || !media) return;
  gsap.matchMedia().add('(min-width: 1024px)', () => {
    gsap.set(media, { transformOrigin: '50% 40%' });
    gsap.to(media, {
      yPercent: -10,
      scale: 1.1,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  });
}

/* ── Lenis (nur ab 1024px: darunter gibt es das mobile Menü mit eigenem
   Scrollbereich, und Touch scrollt ohnehin nativ) ───────────────────── */
function initSmoothScroll() {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const instance = new Lenis({ lerp: 0.11, allowNestedScroll: true });
    instance.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis = instance;
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  });

  // Sprunglinks auf derselben Seite (Header „Features"/„Preise", Hero,
  // Skip-Link): weich scrollen und danach den Fokus ans Ziel übergeben,
  // wie es der Browser beim normalen Sprung auch täte.
  document.addEventListener('click', (e) => {
    if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!link) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    lenis.scrollTo(target, {
      offset: -72,
      duration: 1.2,
      onComplete: () => {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      },
    });
  });
}

/* ── Start ────────────────────────────────────────────────────────────── */
if (motion) {
  initReveals();
  initJourneyLive();
  initHeroParallax();
  initSmoothScroll();
  // Ab hier gelten die Inline-Werte von GSAP, nicht mehr die CSS-Startzustände.
  root.classList.add('h-ready');

  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });
} else {
  root.classList.remove('h-motion');
}

initJourney();
initJourneyRow();
