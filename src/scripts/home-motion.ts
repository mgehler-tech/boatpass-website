/**
 * Bewegung der Startseite.
 *
 * GSAP ist das einzige Animationssystem, Lenis die einzige Smooth-Scroll-
 * Engine (Locomotive wurde bewusst nicht genommen: Lenis lässt das native
 * Scrollen unangetastet und koppelt sich direkt an ScrollTrigger). Three.js gibt es nicht: Die
 * Geschichte tragen echte App-Screens, eine WebGL-Szene wäre hier nur Deko.
 *
 * Der Hero-Auftakt ist reines CSS (HomeHero.astro), damit Text und Handy
 * ab dem ersten Paint stehen und nicht auf dieses Bundle warten.
 *
 * Reduzierte Bewegung / Skript-Sicherung (HomeBoot) → kein Lenis, keine
 * Scrubs, keine Startzustände.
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

/* ── Lernweg unter 1024 px: Chips schalten den Screen ihrer Karte ──────── */
function initJourney() {
  document.querySelectorAll<HTMLElement>('[data-journey-step]').forEach((step) => {
    const chips = Array.from(step.querySelectorAll<HTMLButtonElement>('[data-journey-chip]'));
    const screens = Array.from(step.querySelectorAll<HTMLElement>('[data-journey-inline], [data-journey-live-inline]'));
    chips.forEach((chip) => chip.addEventListener('click', () => {
      const id = chip.dataset.journeyChip;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      screens.forEach((el) => {
        const on = (el.dataset.journeyInline ?? el.dataset.journeyLiveInline) === id;
        // Unsichtbare Screens laden träge; der gewählte soll sofort kommen.
        if (on && el instanceof HTMLImageElement) el.loading = 'eager';
        el.classList.toggle('is-active', on);
      });
      chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }));
  });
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
  const goTo = (c: HTMLElement, behavior: ScrollBehavior) =>
    row.scrollTo({ left: c.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior });
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(cards[i], motion ? 'smooth' : 'auto')));
  // Per Tastatur auf einen Chip: Der Browser rollt nur ein Stück, dann zieht das
  // Einrasten die Reihe zurück und der Fokus steht am Rand (WCAG 2.4.7). Darum
  // selbst die ganze Karte holen und den Chip in seiner Zeile. Ohne Gleiten,
  // sonst hängt der Fokus bei schnellem Tabben hinterher.
  row.addEventListener('focusin', (e) => {
    const chip = e.target as HTMLElement;
    if (!small.matches || !chip.matches('[data-journey-chip]:focus-visible')) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== chip) return;
      const card = chip.closest<HTMLElement>('.hj-step')!;
      const line = chip.closest<HTMLElement>('.hj-chips')!;
      const outside = (el: HTMLElement, box: HTMLElement) => {
        const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
        return a.left < b.left ? a.left - b.left : Math.max(0, a.right - b.right);
      };
      if (outside(card, row)) goTo(card, 'auto');
      const off = outside(chip, line);
      if (off) line.scrollLeft += off + Math.sign(off) * 8; // Platz für den Fokusring
    });
  });
}

/* ── Belebte Screens: Balken füllen sich erst, wenn das Handy im Bild steht ── */
function initJourneyLive() {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.closest('.hj-step')?.classList.add('is-seen');
    }),
    { threshold: 0.4 },
  );
  document.querySelectorAll('.hj-shot').forEach((el) => io.observe(el));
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
