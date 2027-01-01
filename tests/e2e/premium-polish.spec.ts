import { test, expect } from '@playwright/test';
import {
  MIN_STORE_RATINGS,
  displayRating,
  getBoatPassCombinedRating,
  getBoatPassStoreRatingsForDisplay,
} from '../../src/data/apps';

// Bewertungen aus den Daten statt fest im Test: sonst bricht jeder Daten-Refresh die Suite.
const combined = getBoatPassCombinedRating()!;
// Alle sichtbaren Bewertungen zeigen zwei Nachkommastellen aus derselben Funktion (T1).
const fmt = displayRating;

/**
 * Startseite Premium-Politur (Spec docs/superpowers/specs/2026-10-17-premium-polish-design.md).
 * Prüft die sichtbaren Verträge der Umsetzung: seitenweite Tokens, Header,
 * Footer, Hero-Reduktion, Foto-Paneel und Lernweg-Bühne.
 */

// Analytics nicht laden: Ohne Internet hängt das externe Skript und verzögert
// das load-Ereignis, bis page.goto in den Timeout läuft. Der Inline-Stub
// (window.plausible) im BaseLayout fängt Events weiterhin ab.
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, route => route.abort());
});

test.describe('Tokens', () => {
  test('h-tokens are defined on :root on a subpage', async ({ page }) => {
    await page.goto('/sbf-binnen/');
    // Der CSS-Minifier normalisiert Hex (klein) und rgba() (zu #rrggbbaa);
    // geprüft wird deshalb der Wert, nicht seine Schreibweise.
    const paper = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--h-paper').trim());
    expect(paper.toLowerCase()).toBe('#f0f4fa');
    const shadow = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--h-shadow-device').trim());
    expect(shadow).toContain('0 60px 120px -40px');
    expect(shadow).toContain('0 10px 24px -12px');
  });
});

test.describe('ThemeToggle', () => {
  test('header toggle switches and persists the theme on desktop', async ({ page }) => {
    await page.goto('/sbf-binnen/');
    // Zwei Pillen im DOM (Leiste und mobiles Menü); geprüft wird die der Leiste.
    const dark = page.locator('header .site-actions .theme-choice[data-theme-set="dark"]');
    await expect(dark).toBeVisible();
    await expect(dark).toHaveAttribute('aria-label', 'Dunkel');
    await dark.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(dark).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.locator('header .site-actions .theme-choice[data-theme-set="light"]').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect(page.locator('footer .theme-toggle')).toHaveCount(0);
  });
  // Entscheidung 2026-11-28: unter 1024 px sitzt die Pille im Fuß des mobilen
  // Menüs, die Leiste trägt stattdessen den Store-CTA.
  test('on phones the toggle lives in the mobile menu and stays in sync with the desktop one', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/sbf-binnen/');
    await expect(page.locator('header .site-actions .theme-toggle')).toBeHidden();
    await expect(page.locator('#mobile-menu .theme-toggle')).toHaveCount(1);
    await page.locator('#mobile-menu-btn').click();
    await expect(page.locator('#mobile-menu')).toHaveClass(/open/);
    const dark = page.locator('#mobile-menu .theme-choice[data-theme-set="dark"]');
    await expect(dark).toBeVisible();
    await dark.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(dark).toHaveAttribute('aria-pressed', 'true');
    // Ein Klick auf die Pille schließt das Menü nicht (nur Links tun das).
    await expect(page.locator('#mobile-menu')).toHaveClass(/open/);
    // Die (hier versteckte) Pille der Leiste zeigt denselben Zustand.
    await expect(page.locator('header .site-actions .theme-choice[data-theme-set="dark"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('header .site-actions .theme-choice[data-theme-set="light"]')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#mobile-menu .theme-choice[data-theme-set="light"]').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
  test('toggle is hidden without the h-js class', async ({ page }) => {
    await page.goto('/sbf-binnen/');
    const toggle = page.locator('header .site-actions .theme-toggle');
    await expect(toggle).toHaveCount(1);
    await expect(toggle).toBeVisible();
    // Die generische .h-js-only-Regel (display:block) darf die Gruppe nicht überstimmen.
    // Als Flex-Item der Aktionsleiste wird inline-flex zu flex blockifiziert; beides ist richtig.
    expect(await toggle.evaluate(el => getComputedStyle(el).display)).toMatch(/^(inline-)?flex$/);
    await page.evaluate(() => document.documentElement.classList.remove('h-js'));
    await expect(toggle).toBeHidden();
    // Auch die Zeile im mobilen Menü verschwindet samt Beschriftung.
    expect(await page.locator('#mobile-menu .mobile-theme-row').evaluate(el => getComputedStyle(el).display)).toBe('none');
  });
});

test.describe('Header', () => {
  test('has five nav entries, a DE|EN pill, a theme pill and a CTA', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav.site-nav > *')).toHaveCount(5);
    // „Ratgeber" statt „Blog" (Audit 2, W9); Fragebögen stehen unter „Fragen üben“ (Runde 3).
    await expect(page.locator('nav.site-nav a', { hasText: 'Blog' })).toHaveCount(0);
    await expect(page.locator('#guides-menu a', { hasText: 'Alle Artikel' })).toHaveCount(1);
    await expect(page.locator('#practice-menu a.nav-mega-item[href$="/fragebogen/"]')).toHaveCount(2);
    await expect(page.locator('#guides-menu a', { hasText: 'FAQ' })).toHaveCount(1);
    const lang = page.locator('header nav.lang-switcher a.lang-option');
    await expect(lang).toHaveCount(2);
    await expect(lang.nth(0)).toHaveText('DE');
    await expect(lang.nth(0)).toHaveAttribute('aria-current', 'page');
    await expect(lang.nth(1)).toHaveText('EN');
    await expect(lang.nth(1)).toHaveAttribute('href', '/en/');
    await expect(lang.nth(1)).not.toHaveAttribute('aria-current');
    await expect(page.locator('header .site-actions .theme-toggle .theme-choice')).toHaveCount(2);
    await expect(page.locator('a.site-cta')).toHaveAttribute('data-cta-position', 'header');
    await expect(page.locator('a.lang-switch')).toHaveCount(0);
    await expect(page.locator('#guides-menu .nav-mega-icon, #licenses-menu .nav-mega-icon')).toHaveCount(0);
  });

  // Ratgeber: eine Spalte plus Kachel; der App-Vergleich ist ein Eintrag,
  // die Unterseiten verlinkt /sbf-app/ selbst. Keine toten "bald"-Einträge.
  test('mega menus list only clickable entries, the app comparison is one link (DE and EN)', async ({ page }) => {
    for (const { path, compare, label } of [
      { path: '/', compare: '/sbf-app/', label: 'Apps im Vergleich' },
      { path: '/en/', compare: '/en/sbf-app/', label: 'Apps compared' },
    ]) {
      await page.goto(path);
      await expect(page.locator('#guides-menu .nav-mega-col')).toHaveCount(1);
      await expect(page.locator('#practice-menu .nav-mega-col')).toHaveCount(2);
      await expect(page.locator('#guides-menu .nav-mega-promo')).toHaveCount(1);
      const link = page.locator(`#guides-menu a.nav-mega-item[href="${compare}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toContainText(label);
      await expect(page.locator('#guides-menu a[href*="-app"]:not([href$="/sbf-app/"])')).toHaveCount(0);
      await expect(page.locator(`#mobile-acc-guides-body a[href="${compare}"]`)).toHaveCount(1);
      await expect(page.locator('#mobile-acc-guides-body a[href*="-app"]:not([href$="/sbf-app/"])')).toHaveCount(0);
      // Jeder Eintrag beider Menüs ist ein Link (früher: Bodenseeschifferpatent "bald").
      await expect(page.locator('#licenses-menu .nav-mega-item:not(a), #practice-menu .nav-mega-item:not(a), #guides-menu .nav-mega-item:not(a)')).toHaveCount(0);
      await expect(page.locator('#mobile-menu .mobile-nav-sublink:not(a)')).toHaveCount(0);
      await expect(page.locator('header.site-header')).not.toContainText(/Bodensee|Lake Constance/);
    }
  });

  test('is transparent at the top of the homepage and solid after scrolling, solid on subpages', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header.site-header');
    await expect(header).toHaveAttribute('data-hero', '');
    await expect(header).not.toHaveClass(/is-scrolled/);
    expect(await header.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(header).toHaveClass(/is-scrolled/);
    await page.goto('/sbf-binnen/');
    await expect(page.locator('header.site-header')).not.toHaveAttribute('data-hero');
    expect(await page.locator('header.site-header').evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('falls back to a solid header without JavaScript and keeps a non-color-mix background', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header.site-header');
    expect(await header.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    // Ohne JavaScript gibt es kein h-js: die Kopfzeile muss dann Fläche sein,
    // sonst steht sie beim Scrollen durchsichtig über Foto und Navy-Abschnitten.
    await page.evaluate(() => document.documentElement.classList.remove('h-js'));
    expect(await header.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
    // Browser ohne color-mix() (iOS 15, Safari < 16.2) brauchen eine Rückfall-Deklaration davor.
    const css = await page.evaluate(async () => {
      const hrefs = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(l => l.href);
      const texts = await Promise.all(hrefs.map(h => fetch(h).then(r => r.text())));
      return texts.join('\n');
    });
    expect(css).toMatch(/background:\s*var\(--h-paper\);\s*background:\s*color-mix\(/);
    expect(css).not.toMatch(/background:\s*var\(--h-deep\);\s*background:\s*color-mix\(/);
  });

  // Unter 1024 px: Logo · DE|EN · kompakter Store-CTA · Menü in einer Zeile.
  // Ab 375 px steht die volle Beschriftung im Knopf (Runde 4, Nr. 11). Geprüft
  // auf den Lizenzseiten: Auf der Startseite ersetzt am Handy die Leiste am
  // unteren Rand diesen Knopf (home-app-bar.spec.ts).
  for (const { path, width, label, name } of [
    { path: '/en/sbf-inland/', width: 360, label: 'short', name: 'Get App' },
    { path: '/sbf-binnen/', width: 360, label: 'short', name: 'App laden' },
    { path: '/sbf-binnen/', width: 374, label: 'short', name: 'App laden' },
    { path: '/sbf-binnen/', width: 375, label: 'long', name: 'App laden' },
    { path: '/en/sbf-inland/', width: 375, label: 'long', name: 'Get App' },
    { path: '/sbf-binnen/', width: 390, label: 'long', name: 'App laden' },
    { path: '/sbf-binnen/', width: 421, label: 'long', name: 'App laden' },
    { path: '/sbf-binnen/', width: 479, label: 'long', name: 'App laden' },
  ]) {
    test(`logo, language pill, store CTA and menu fit one row at ${width}px (${path})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 780 });
      await page.goto(path);
      const en = path.startsWith('/en/');
      await expect(page.locator(`nav.lang-switcher a.lang-option[hreflang="${en ? 'en' : 'de'}"]`)).toHaveAttribute('aria-current', 'page');
      if (en) {
        await expect(page.locator('nav.lang-switcher a.lang-option[hreflang="de"]')).toHaveAttribute('href', '/sbf-binnen/');
        await expect(page.locator('nav.lang-switcher')).toHaveAttribute('aria-label', 'Language');
      }
      const cta = page.locator('header .site-actions a.site-cta');
      await expect(cta).toBeVisible();
      await expect(cta).toHaveAttribute('data-cta-position', 'header');
      await expect(cta).toHaveAccessibleName(name);
      await expect(cta.locator('.site-cta-long')).toHaveText(name);
      await expect(cta.locator('.site-cta-long')).toBeVisible({ visible: label === 'long' });
      await expect(cta.locator('.site-cta-short')).toHaveText(en ? 'Get' : 'Laden');
      await expect(cta.locator('.site-cta-short')).toBeVisible({ visible: label === 'short' });
      expect((await cta.boundingBox())!.height).toBeLessThan(50);
      await expect(page.locator('header .site-actions .theme-toggle')).toBeHidden();
      const logo = (await page.locator('.logo-link').boundingBox())!;
      const lang = (await page.locator('nav.lang-switcher').boundingBox())!;
      const ctaBox = (await cta.boundingBox())!;
      const burger = (await page.locator('#mobile-menu-btn').boundingBox())!;
      expect(lang.x).toBeGreaterThan(logo.x + logo.width);
      expect(ctaBox.x).toBeGreaterThan(lang.x + lang.width);
      expect(burger.x).toBeGreaterThanOrEqual(ctaBox.x + ctaBox.width);
      expect(burger.x + burger.width).toBeLessThanOrEqual(width);
      for (const box of [lang, ctaBox, burger]) {
        expect(Math.abs(logo.y + logo.height / 2 - (box.y + box.height / 2))).toBeLessThan(4);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test('from 480px the header CTA shows the full label', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    const cta = page.locator('header .site-actions a.site-cta');
    await expect(cta.locator('.site-cta-long')).toBeVisible();
    await expect(cta.locator('.site-cta-short')).toBeHidden();
    await expect(page.locator('header .site-actions .theme-toggle')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('mega menu stays inside a 1024px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    for (const name of ['licenses', 'practice', 'guides']) {
      await page.locator(`#${name}-trigger`).hover();
      await expect(page.locator(`#${name}-menu`)).toBeVisible();
      const box = await page.locator(`#${name}-menu`).boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(1024);
    }
  });

  test('Escape closes the mega menu opened by keyboard focus or hover (WCAG 1.4.13)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const trigger = page.locator('#guides-trigger');
    const menu = page.locator('#guides-menu');
    // Tastatur: Fokus öffnet, Escape schließt, Fokus bleibt auf dem Auslöser.
    await trigger.focus();
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    // Erneut betätigen öffnet wieder.
    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    // Escape aus einem Menüpunkt heraus: Fokus springt zurück auf den Auslöser.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.blur();
    // Maus: Hover öffnet, Escape schließt, nach Verlassen öffnet Hover erneut.
    await page.locator('#licenses-trigger').hover();
    await expect(page.locator('#licenses-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#licenses-menu')).toBeHidden();
    await page.mouse.move(700, 600);
    await page.locator('#licenses-trigger').hover();
    await expect(page.locator('#licenses-menu')).toBeVisible();
  });

  test('mobile menu has Preise, a Ratgeber accordion with all articles, and CTA plus theme toggle in its footer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('#mobile-menu-btn').click();
    await expect(page.locator('#mobile-menu')).toHaveClass(/open/);
    await expect(page.locator('#mobile-menu .mobile-nav-link', { hasText: 'Preise' })).toBeVisible();
    await expect(page.locator('#mobile-menu > nav > a.mobile-nav-link', { hasText: 'Blog' })).toHaveCount(0);
    await page.locator('#mobile-menu .mobile-accordion-trigger', { hasText: 'Ratgeber' }).click();
    await expect(page.locator('#mobile-acc-guides-body a', { hasText: 'Alle Artikel' })).toBeVisible();
    // Zugeklappte Untermenüs sind nicht per Tab erreichbar (Audit 2, Z2).
    await expect(page.locator('#mobile-acc-body a').first()).toBeHidden();
    await expect(page.locator('#mobile-menu > nav > a', { hasText: 'Kontakt' })).toBeVisible();
    const footer = page.locator('#mobile-menu .mobile-menu-footer');
    await expect(footer.locator('a.mobile-cta-btn[data-cta-position="header"]')).toBeVisible();
    await expect(footer.locator('.theme-toggle .theme-choice')).toHaveCount(2);
    await expect(footer.locator('.theme-choice[data-theme-set="dark"]')).toBeVisible();
    await expect(page.locator('header .site-actions .theme-toggle')).toBeHidden();
  });

  test('burger names its action and turns into a cross while the menu is open (DE and EN)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const { path, open, close } of [
      { path: '/', open: 'Menü öffnen', close: 'Menü schließen' },
      { path: '/en/', open: 'Open menu', close: 'Close menu' },
    ]) {
      await page.goto(path);
      const btn = page.locator('#mobile-menu-btn');
      const lines = btn.locator('.hamburger-line');
      await expect(btn).toHaveAttribute('aria-label', open);
      expect(await lines.first().evaluate(el => getComputedStyle(el).transform)).toBe('none');
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'true');
      await expect(btn).toHaveAttribute('aria-label', close);
      // Ohne Bewegung (reduced motion) sofort gedreht: beide Linien tragen eine Matrix.
      expect(await lines.first().evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
      expect(await lines.last().evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
      // global.css schaltet Übergänge unter reduced motion ab.
      const duration = await lines.first().evaluate(el => parseFloat(getComputedStyle(el).transitionDuration));
      expect(duration).toBeLessThan(0.01);
      // Schließen per Escape setzt Name und Bild zurück.
      await page.keyboard.press('Escape');
      await expect(btn).toHaveAttribute('aria-expanded', 'false');
      await expect(btn).toHaveAttribute('aria-label', open);
      expect(await lines.first().evaluate(el => getComputedStyle(el).transform)).toBe('none');
    }
  });
});

test.describe('Footer', () => {
  test('one rating line as in the hero, no icons, no theme toggle', async ({ page }) => {
    const shown = getBoatPassStoreRatingsForDisplay();
    expect(shown.every(r => r.rating.ratings >= MIN_STORE_RATINGS)).toBe(true);
    await page.goto('/');
    await expect(page.locator('footer .hh-rating')).toHaveCount(1);
    await expect(page.locator('footer .hh-rating')).toContainText(fmt(combined.score, 'de'));
    await expect(page.locator('footer .hh-rating')).toContainText(`${combined.ratings} Bewertungen`);
    await expect(page.locator('footer .footer-col h2')).toHaveCount(4);
    await expect(page.locator('footer .footer-links svg')).toHaveCount(0);
    await expect(page.locator('footer .footer-col')).toHaveCount(4);
    await expect(page.locator('footer .theme-toggle')).toHaveCount(0);
    await expect(page.locator('footer')).not.toContainText('Entwickelt mit');
    await expect(page.locator('#footer-badge-ios')).toBeVisible();
  });

  test('links the three social channels with icon and name, opening in a new tab', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('footer .footer-social-links a');
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute('href', 'https://www.instagram.com/boatpass_de/');
    await expect(links.nth(1)).toHaveAttribute('href', 'https://www.tiktok.com/@boatpass_de');
    await expect(links.nth(2)).toHaveAttribute('href', 'https://www.youtube.com/@boatpass_de');
    await expect(links.first()).toHaveAttribute('target', '_blank');
    await expect(page.locator('footer .footer-social-links a svg')).toHaveCount(3);
    await expect(links.nth(1)).toContainText('TikTok');
  });
});

test.describe('Hero reduction', () => {
  test('rating is one line, facts are one sentence, rating appears three times (DE)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hh-actions .hh-rating .h-num')).toHaveText(fmt(combined.score, 'de'));
    await expect(page.locator('.hh-actions .hh-rating')).toContainText(`${combined.ratings} Bewertungen`);
    await expect(page.locator('.hh-rating-score, .hh-data')).toHaveCount(0);
    await expect(page.locator('.hh-note')).toHaveCount(0);
    await expect(page.locator('.hh-sub')).toContainText('ohne Account und ohne Abo');
    await expect(page.locator('.hx-rating')).toHaveCount(0);
    // Derselbe Gesamtwert in Hero und Footer, der Play-Wert steht nur im Rezensionsblock.
    const texts = await page.locator('.hh-rating .h-num').allInnerTexts();
    expect(new Set(texts)).toEqual(new Set([fmt(combined.score, 'de')]));
    expect(await page.evaluate(() => /\d,\d{3}/.test([...document.querySelectorAll('.hh-rating, .hr-scores, footer')].map(e => (e as HTMLElement).innerText).join(' ')))).toBe(false);
  });
  test('EN parity', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.hh-actions .hh-rating .h-num')).toHaveText(fmt(combined.score, 'en'));
    await expect(page.locator('.hh-actions .hh-rating')).toContainText(`${combined.ratings} ratings`);
    const texts = await page.locator('.hh-rating .h-num').allInnerTexts();
    expect(new Set(texts)).toEqual(new Set([fmt(combined.score, 'en')]));
  });
});

test.describe('Hero photo pipeline', () => {
  test('renders a day picture per scene; the start scene (Binnen) loads eagerly with avif/webp sources', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hh-panel picture.hh-photo--day')).toHaveCount(3);
    const pic = page.locator('.hh-panel picture.hh-photo--day[data-scene="binnen"]');
    await expect(pic).toHaveClass(/is-active/);
    // Quellen je Ausschnitt; __themeMedia schaltet sie je nach Darstellung (Audit 3, E1).
    await expect(pic.locator('source[data-scheme="light"][data-media="(min-width: 1024px)"][type="image/avif"]')).toHaveCount(1);
    await expect(pic.locator('source[data-scheme="light"]:not([data-media])[type="image/webp"]')).toHaveCount(1);
    const img = pic.locator('img');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('alt', '');
    expect(await img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('.hh-phone img[fetchpriority="high"]')).toHaveCount(0);
  });

  test('ships a dusk picture that only shows (and only loads) in dark mode', async ({ page }) => {
    await page.goto('/');
    const dusk = page.locator('.hh-panel picture.hh-photo--dusk[data-scene="binnen"]');
    await expect(dusk).toHaveCount(1);
    // Hell: Dämmerung unsichtbar und nicht geladen, Tag sichtbar.
    await expect(dusk).toBeHidden();
    expect(await dusk.locator('img').evaluate(el => (el as HTMLImageElement).currentSrc)).not.toMatch(/dusk/);
    await expect(page.locator('.hh-photo--day.is-active')).toBeVisible();
    // Dunkel (per Umschalter): Dämmerung sichtbar, Tag unsichtbar.
    await page.locator('header .site-actions .theme-choice[data-theme-set="dark"]').click();
    await expect(dusk).toBeVisible();
    await expect.poll(() => dusk.locator('img').evaluate(el => (el as HTMLImageElement).currentSrc)).toMatch(/dusk/);
    await expect(page.locator('.hh-photo--day.is-active')).toBeHidden();
  });

  test('mobile band sizes match the rendered width and the parallax overhang is desktop-only', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    // Unter 640 px füllt das 2:3-Bild das hochkante Band, rund 100vw breit.
    for (const variant of ['day', 'dusk']) {
      await expect(page.locator(`.hh-photo--${variant}[data-scene="binnen"] source[data-scheme]:not([data-media])[type="image/webp"]`)).toHaveAttribute('sizes', '(min-width: 1024px) 42vw, 100vw');
    }
    const day = page.locator('.hh-photo--day.is-active');
    expect(await day.evaluate(el => getComputedStyle(el).bottom)).toBe('0px');
    await page.setViewportSize({ width: 1280, height: 800 });
    expect(parseFloat(await day.evaluate(el => getComputedStyle(el).bottom))).toBeLessThan(0);
  });
});

// Der Auftakt hebt Karte bzw. Gerät 1,4 s lang an; Maße erst danach nehmen.
async function phoneSettled(page: import('@playwright/test').Page) {
  await page.locator('.hh-phone-wrap').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
}

test.describe('Hero panel', () => {
  for (const vp of [{ w: 1280, h: 720 }, { w: 1280, h: 620 }, { w: 1440, h: 900 }]) {
    test(`CTA visible without scrolling, question fully inside the panel at ${vp.w}x${vp.h}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto('/');
      // Desktop: die Store-Badges sind der Hero-CTA.
      const cta = await page.locator('#hero-badge-ios').boundingBox();
      expect(cta!.y + cta!.height).toBeLessThanOrEqual(vp.h);
      await phoneSettled(page);
      const phone = await page.locator('.hh-phone').boundingBox();
      const panel = await page.locator('.hh-panel').boundingBox();
      expect(phone!.y).toBeLessThan(vp.h);
      // Ab 840 px Fensterhöhe ein Handy mit Rahmen, darunter die Karte ohne
      // Rahmen. Nie angeschnitten: oben wie unten Luft zum Paneelrand.
      const framed = vp.h >= 840;
      expect(phone!.width).toBeGreaterThanOrEqual(framed ? 200 : 300);
      expect(phone!.width).toBeLessThanOrEqual(framed ? 360 : 420);
      expect(await page.locator('.hhq-screen').evaluate(el => getComputedStyle(el).containerType)).toBe(framed ? 'inline-size' : 'normal');
      expect(phone!.y).toBeGreaterThanOrEqual(panel!.y + 16);
      expect(phone!.y + phone!.height).toBeLessThanOrEqual(panel!.y + panel!.height - 16);
      expect(panel!.y).toBeGreaterThanOrEqual(64);
      // Rechte Kante am Viewport-Rand; 16 px Toleranz für eine eventuelle Scrollbar.
      expect(panel!.x + panel!.width).toBeGreaterThanOrEqual(vp.w - 16);
      // Das Gerät beginnt unterhalb der Faktenzeile.
      const facts = await page.locator('.hh-fact:not([hidden])').boundingBox();
      expect(phone!.y).toBeGreaterThan(facts!.y + facts!.height);
    });
  }
  for (const w of [360, 1024, 1280, 1920]) {
    test(`no horizontal overflow at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto('/');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over).toBeLessThanOrEqual(0);
    });
  }
  test('mobile band is full-bleed and grows with the question card (no device frame)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await phoneSettled(page);
    const panel = await page.locator('.hh-panel').boundingBox();
    expect(panel!.x).toBe(0);
    expect(panel!.width).toBe(375);
    expect(panel!.height).toBeGreaterThanOrEqual(560);
    const phone = await page.locator('.hh-phone').boundingBox();
    expect(phone!.width).toBe(343);
    expect(phone!.y).toBeGreaterThanOrEqual(panel!.y + 16);
    expect(phone!.y + phone!.height).toBeLessThanOrEqual(panel!.y + panel!.height - 16);
  });
  test('tablet panel centres the question card', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await phoneSettled(page);
    const panel = await page.locator('.hh-panel').boundingBox();
    expect(panel!.width).toBe(768);
    const phone = await page.locator('.hh-phone').boundingBox();
    expect(phone!.width).toBe(440);
    expect(Math.round(phone!.x + phone!.width / 2)).toBe(384);
    expect(phone!.y).toBeGreaterThanOrEqual(panel!.y + 16);
    expect(phone!.y + phone!.height).toBeLessThanOrEqual(panel!.y + panel!.height - 16);
  });
  test('dark mode shows the dusk photo with a light overlay', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('.hh-photo--dusk.is-active')).toBeVisible();
    await expect(page.locator('.hh-photo--day.is-active')).toBeHidden();
    // Ein nicht erzeugtes ::after meldet ebenfalls Opazität 1 – deshalb zusätzlich der Verlauf.
    expect(await page.locator('.hh-panel').evaluate(el => getComputedStyle(el, '::after').backgroundImage)).toContain('linear-gradient');
    const opacity = parseFloat(await page.locator('.hh-panel').evaluate(el => getComputedStyle(el, '::after').opacity));
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(0.6);
  });
});

test.describe('Hero licence picker', () => {
  test('chips switch question, facts and scene; arrow keys move the selection', async ({ page }) => {
    await page.goto('/');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(5);
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.hh-fact:not([hidden])')).toContainText('300 Fragen');
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.hh-fact:not([hidden])')).toContainText('285 Fragen');
    await expect(page.locator('.hh-shot:not([hidden])')).toHaveAttribute('data-license', 'see');
    await expect(page.locator('.hh-shot:not([hidden])')).toHaveCount(1);
    // Während der Horizont-Blende sind kurz beide Szenen aktiv; danach nur See.
    await expect(page.locator('.hh-photo--day[data-scene="see"]')).toHaveClass(/is-active/);
    await expect(page.locator('.hh-photo--day.is-active')).toHaveCount(1);
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'hh-tab-see');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.hh-photo--day[data-scene="funk"]')).toHaveClass(/is-active/);
    await expect(page.locator('.hh-photo--day.is-active')).toHaveCount(1);
  });
  test('EN parity', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.getByRole('tablist')).toHaveAttribute('aria-label', 'Choose a licence');
    await page.getByRole('tab', { name: 'SBF Coastal' }).click();
    await expect(page.locator('.hh-fact:not([hidden])')).toContainText('285 questions');
  });
});

// Prüfungsfrage im Hero (HeroQuestion.astro): je Schein eine echte Frage zum
// Antippen; nach der Antwort kommen Erklärung und Merkhilfe wie in der App,
// darunter der Weg in die App und zum Quiz.
test.describe('Hero question', () => {
  const item = (page: import('@playwright/test').Page) => page.locator('.hhq-item:not([hidden])');
  // Vor der Antwort passt die Frage ganz in den Screen, nichts scrollt.
  const fits = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const screen = document.querySelector('.hhq-screen')!;
      const scroll = document.querySelector('.hhq-item:not([hidden]) .hhq-scroll')!;
      return screen.scrollHeight <= screen.clientHeight + 1 && scroll.scrollHeight <= scroll.clientHeight + 1;
    });
  // Nach der Antwort: Button und Link bleiben im Screen stehen, das Urteil
  // liegt im sichtbaren Teil der Frage (sie scrollt, wenn die Höhe fest ist).
  const resolved = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const shown = '.hhq-item:not([hidden])';
      const screen = box('.hhq-screen');
      const scroll = box(`${shown} .hhq-scroll`);
      const verdict = box(`${shown} .hhq-verdict`);
      const cta = box(`${shown} .hhq-cta`);
      const more = box(`${shown} .hhq-more`);
      return (
        document.querySelector('.hhq-screen')!.scrollHeight <= document.querySelector('.hhq-screen')!.clientHeight + 1 &&
        cta.top >= scroll.bottom - 1 &&
        more.bottom <= screen.bottom + 1 &&
        verdict.top >= scroll.top - 1 &&
        verdict.bottom <= scroll.bottom + 1
      );
    });
  // Das Handy hebt sich mit der Dünung; der Zeiger über dem Gerät hält sie an.
  // (Zeiger direkt setzen: hover() würde selbst auf Stillstand warten.)
  const rest = async (page: import('@playwright/test').Page) => {
    const box = (await page.locator('.hh-phone').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 12);
    await expect.poll(() => page.locator('.hh-phone-float').evaluate(el => getComputedStyle(el).animationPlayState)).toBe('paused');
  };

  test('a wrong answer keeps the chosen and the correct answer, explains, and leads to the app and the quiz', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await phoneSettled(page);
    await expect(item(page).locator('.hhq-source')).toContainText('SBF Binnen · Amtliche Frage 157');
    await expect(item(page).locator('.hhq-q')).toHaveText('Was bedeutet dieses Tafelzeichen?');
    await expect(item(page).locator('.hhq-fig img')).toHaveAttribute('alt', 'Rot umrandete Tafel mit rot durchgestrichener Schiffsschraube');
    expect(await item(page).locator('.hhq-fig img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const answers = item(page).locator('.hhq-answer');
    await expect(answers).toHaveCount(4);
    await expect(item(page).locator('.hhq-after')).toBeHidden();
    expect(await fits(page)).toBe(true);

    await rest(page);
    await answers.nth(0).click();
    await expect(item(page)).toHaveAttribute('data-state', 'wrong');
    await expect(answers.nth(0)).toHaveClass(/is-wrong/);
    await expect(answers.nth(1)).toHaveClass(/is-correct/);
    await expect(answers.nth(1)).toContainText('Fahrverbot für Fahrzeuge mit Maschinenantrieb.');
    await expect(item(page).locator('.hhq-answer:visible')).toHaveCount(2);
    await expect(item(page).locator('.hhq-verdict')).toHaveText('Leider falsch');
    // Erklärung vollständig und Merkhilfe wortgleich wie in der App.
    await expect(item(page).locator('.hhq-expl')).toHaveText('Das Zeichen A.12 verbietet die Fahrt für jedes Fahrzeug mit Maschinenantrieb. Andere Antriebsarten, insbesondere Segel- und Muskelkraft, werden von diesem Zeichen nicht erfasst.');
    await expect(item(page).locator('.hhq-mnemo-label')).toHaveText('Merkhilfe');
    await expect(item(page).locator('[data-mnemonic]')).toHaveText('Durchgestrichener Propeller: Maschinenantrieb verboten; Segel- und Muskelkraft erfasst dieses Zeichen nicht.');
    await expect(item(page).locator('[data-mnemonic]')).toBeInViewport();
    await expect(item(page).locator('.hhq-hint')).toBeHidden();
    await expect(page.locator('.hhq [data-status]')).toContainText('Richtige Antwort: Fahrverbot für Fahrzeuge mit Maschinenantrieb.');
    await expect(page.locator('.hhq [data-status]')).toContainText('Merkhilfe: Durchgestrichener Propeller');
    const cta = item(page).locator('.hhq-cta');
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('data-cta-position', 'hero-question');
    await expect(cta).toHaveAttribute('href', '/app/');
    await expect(cta).toContainText('Kostenlos starten');
    await expect(item(page).locator('.hhq-more')).toHaveAttribute('href', '#quiz');
    await expect(page.locator('#quiz')).toHaveCount(1);
    // Nichts verdeckt: Urteil sichtbar, Button und Link stehen im Screen.
    await expect.poll(() => resolved(page)).toBe(true);
    // Ein zweiter Klick ändert nichts mehr (aria-disabled, deshalb erzwungen).
    await answers.nth(1).click({ force: true });
    await expect(item(page)).toHaveAttribute('data-state', 'wrong');
  });

  test('every licence has its own question that fits the phone before and after the answer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await phoneSettled(page);
    const expected = [
      ['SBF Binnen', 'Amtliche Frage 157'],
      ['SBF See', 'Amtliche Frage 190'],
      ['UBI', 'Amtliche Frage 111'],
      ['SRC', 'Amtliche Frage 58'],
      ['LRC', 'Amtliche Frage 55'],
    ];
    for (const [name, source] of expected) {
      await page.getByRole('tab', { name }).click();
      await expect(item(page).locator('.hhq-source')).toContainText(`${name} · ${source}`);
      await expect(item(page).locator('.hhq-answer')).toHaveCount(4);
      // Die neue Frage gleitet von unten nach; erst danach messen.
      await item(page).evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      expect(await fits(page)).toBe(true);
      await rest(page);
      await item(page).locator('.hhq-answer[data-right]').click();
      await expect(item(page).locator('.hhq-verdict')).toHaveText('Richtig!');
      await expect(item(page).locator('.hhq-answer:visible')).toHaveCount(1);
      await expect(item(page).locator('.hhq-cta')).toBeVisible();
      await expect.poll(() => resolved(page)).toBe(true);
      // Passt die Auflösung nicht ganz, ist die Frage per Tastatur scrollbar;
      // am Ende steht in jedem Fall die Merkhilfe im Bild.
      const scroll = item(page).locator('.hhq-scroll');
      const overflows = await scroll.evaluate(el => el.scrollHeight > el.clientHeight + 1);
      if (overflows) {
        await expect(scroll).toHaveAttribute('tabindex', '0');
        await expect(scroll).toHaveAttribute('aria-label', 'Frage mit Erklärung und Merkhilfe');
      } else {
        await expect(scroll).not.toHaveAttribute('tabindex');
      }
      await scroll.evaluate(el => el.scrollTo(0, el.scrollHeight));
      await expect(item(page).locator('[data-mnemonic]')).toBeInViewport({ ratio: 1 });
    }
  });

  test('on a phone the question is a readable card with large touch targets', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await phoneSettled(page);
    const answer = item(page).locator('.hhq-answer').first();
    expect(parseFloat(await answer.evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(15);
    expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    expect(parseFloat(await item(page).locator('.hhq-q').evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(17);
    await page.getByRole('tab', { name: 'LRC' }).click();
    await item(page).locator('.hhq-answer[data-right]').click();
    await expect(item(page).locator('.hhq-verdict')).toHaveText('Richtig!');
    // Die Karte wächst mit: Erklärung und Merkhilfe stehen ganz da, nichts scrollt.
    await expect(item(page).locator('[data-mnemonic]')).toContainText('Inmarsat-Satelliten sind geostationär');
    expect(await item(page).locator('.hhq-scroll').evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    const more = (await item(page).locator('.hhq-more').boundingBox())!;
    expect(more.height).toBeGreaterThanOrEqual(44);
    const card = (await page.locator('.hh-phone').boundingBox())!;
    const panel = (await page.locator('.hh-panel').boundingBox())!;
    expect(card.y + card.height).toBeLessThanOrEqual(panel.y + panel.height - 16);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('in a low desktop window the card stays inside the panel after the answer', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 620 });
    await page.goto('/');
    await phoneSettled(page);
    for (const name of ['SBF Binnen', 'SBF See']) {
      await page.getByRole('tab', { name }).click();
      await item(page).locator('.hhq-answer:not([data-right])').first().click();
      await expect(item(page).locator('.hhq-cta')).toBeVisible();
      // Erst messen, wenn Frage und Auflösung stehen (beide gleiten nach).
      await item(page).evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
      const card = (await page.locator('.hh-phone').boundingBox())!;
      const panel = (await page.locator('.hh-panel').boundingBox())!;
      expect(card.y + card.height).toBeLessThanOrEqual(panel.y + panel.height - 16);
      const more = (await item(page).locator('.hhq-more').boundingBox())!;
      expect(more.y + more.height).toBeLessThanOrEqual(card.y + card.height + 1);
      expect((await item(page).locator('.hhq-fig').boundingBox())!.height).toBeGreaterThanOrEqual(56);
      await expect.poll(() => resolved(page)).toBe(true);
    }
  });

  test('EN parity', async ({ page }) => {
    await page.goto('/en/');
    await expect(item(page).locator('.hhq-source')).toContainText('SBF Inland · Official question 157');
    await page.getByRole('tab', { name: 'SRC' }).click();
    await expect(item(page).locator('.hhq-q')).toHaveText('On which VHF channel does alerting by DSC take place?');
    await item(page).locator('.hhq-answer', { hasText: 'Channel 70' }).click();
    await expect(item(page).locator('.hhq-verdict')).toHaveText('Correct!');
    await expect(item(page).locator('.hhq-expl')).toContainText('The spoken distress call, by contrast, is on channel 16.');
    await expect(item(page).locator('.hhq-mnemo-label')).toHaveText('Mnemonic');
    await expect(item(page).locator('[data-mnemonic]')).toHaveText('DSC = channel 70; voice distress = channel 16.');
    await expect(item(page).locator('.hhq-cta')).toContainText('Start for free');
    await expect(item(page).locator('.hhq-more')).toHaveText('Try more questions here');
  });

  test('without JavaScript the solution is shown instead of dead buttons', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(item(page).locator('.hhq-after')).toBeVisible();
    await expect(item(page).locator('.hhq-verdict')).toBeHidden();
    await expect(item(page).locator('.hhq-expl')).toContainText('A.12');
    await expect(item(page).locator('[data-mnemonic]')).toContainText('Durchgestrichener Propeller');
    await expect(item(page).locator('.hhq-cta')).toBeVisible();
    expect(await item(page).locator('.hhq-answer[data-right]').evaluate(el => getComputedStyle(el).pointerEvents)).toBe('none');
    await context.close();
  });
});

// Richtung „Horizont“ (2026-10-31): Szenenwechsel als Blende vom Horizont,
// Handy mit Dünung und Spiegelung (ab 840 px Fensterhöhe), Video-Slots je
// Szene (noch ohne Clips).
test.describe('Hero horizon stage', () => {
  test('switching the scene opens the new photo from the horizon, then only it stays active', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/h-ready/);
    await page.getByRole('tab', { name: 'SBF See' }).click();
    const see = page.locator('.hh-photo--day[data-scene="see"]');
    // Während der Blende liegt die neue Szene über der alten, beschnitten auf ein Band um den Horizont.
    await expect(see).toHaveClass(/is-entering/);
    expect(await see.evaluate(el => getComputedStyle(el).clipPath)).toContain('inset');
    await expect(page.locator('.hh-photo--day[data-scene="binnen"]')).toHaveClass(/is-active/);
    // Danach: nur noch See aktiv, ohne Beschnitt.
    await expect(see).not.toHaveClass(/is-entering/);
    await expect(page.locator('.hh-photo--day.is-active')).toHaveCount(1);
    expect(await see.evaluate(el => getComputedStyle(el).clipPath)).toBe('none');
  });

  test('the phone floats with a soft reflection and rests while the question is in use', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/h-ready/);
    const reflect = page.locator('.hh-reflect');
    await expect(reflect).toHaveAttribute('aria-hidden', 'true');
    await phoneSettled(page);
    // Unter dem Gerät, im Paneel, rein dekorativ.
    const phone = (await page.locator('.hh-phone').boundingBox())!;
    const box = (await reflect.boundingBox())!;
    const panel = (await page.locator('.hh-panel').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(phone.y + phone.height - 8);
    expect(box.y + box.height).toBeLessThanOrEqual(panel.y + panel.height + 1);
    expect(await page.locator('.hh-phone-float').evaluate(el => el.getAnimations().some(a => (a as CSSAnimation).animationName === 'hh-bob'))).toBe(true);
    // Fokus in der Frage hält die Dünung an, damit die Antworten stillstehen.
    await page.locator('.hhq-item:not([hidden]) .hhq-answer').first().focus();
    expect(await page.locator('.hh-phone-float').evaluate(el => getComputedStyle(el).animationPlayState)).toBe('paused');
  });

  test('ships no video until clips exist, and the stage rests when the hero leaves the screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/h-ready/);
    await expect(page.locator('.hh-video')).toHaveCount(0);
    await expect(page.locator('.hh-photo[data-video-tall], .hh-photo[data-video-wide]')).toHaveCount(0);
    await expect(page.locator('.hh')).not.toHaveClass(/is-offscreen/);
    await page.evaluate(() => window.scrollTo(0, 3000));
    await expect(page.locator('.hh')).toHaveClass(/is-offscreen/);
  });

  test('desktop: scrolling out pushes the camera towards the water, the phone stays put', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/h-ready/);
    await phoneSettled(page);
    const scale = () => page.locator('.hh-media').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
    expect(await scale()).toBeCloseTo(1, 2);
    const phoneBefore = (await page.locator('.hh-phone-pos').evaluate(el => el.getBoundingClientRect().top + window.scrollY));
    await page.mouse.wheel(0, 400);
    await expect.poll(scale).toBeGreaterThan(1.02);
    const phoneAfter = (await page.locator('.hh-phone-pos').evaluate(el => el.getBoundingClientRect().top + window.scrollY));
    expect(Math.abs(phoneAfter - phoneBefore)).toBeLessThan(1);
  });

  test('reduced motion: no drift, no swell, scenes switch without the horizon wipe', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.getAnimations().map(a => (a as CSSAnimation).animationName).filter(n => ['hh-drift', 'hh-bob'].includes(n)))).toEqual([]);
    await page.getByRole('tab', { name: 'SBF See' }).click();
    const see = page.locator('.hh-photo--day[data-scene="see"]');
    await expect(see).toHaveClass(/is-active/);
    await expect(see).not.toHaveClass(/is-entering/);
    await expect(page.locator('.hh-photo--day.is-active')).toHaveCount(1);
    await expect(page.locator('.hh-shot:not([hidden])')).toHaveAttribute('data-license', 'see');
  });
});

test.describe('Journey phones', () => {
  test('each stage has its own free-standing, uncropped phone', async ({ page }) => {
    for (const [w, min] of [[1440, 250], [1024, 210]]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto('/');
      const shots = page.locator('.hj-shot');
      await expect(shots).toHaveCount(4);
      for (const shot of await shots.all()) {
        // Ganz zu sehen: Seitenverhältnis stimmt, die Bühne schneidet nichts ab.
        const phone = (await shot.boundingBox())!;
        const stage = (await shot.locator('xpath=ancestor::li').boundingBox())!;
        expect(phone.width).toBeGreaterThanOrEqual(min);
        expect(phone.height / phone.width).toBeGreaterThan(2);
        expect(phone.y).toBeGreaterThanOrEqual(stage.y);
        expect(phone.y + phone.height).toBeLessThanOrEqual(stage.y + stage.height);
        expect(phone.x + phone.width).toBeLessThanOrEqual(stage.x + stage.width);
      }
    }
  });
});

test.describe('Reviews swipe row keyboard access', () => {
  // WCAG 2.1.1: Below 1024px the review cards scroll horizontally and contain no
  // focusable content. The list itself must be a tab stop, otherwise keyboard
  // users in browsers without focusable scrollers (Safari) only see card one.
  test('mobile: list is focusable and scrolls with the arrow keys', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const list = page.locator('.hr-list');
    await expect(list).toHaveAttribute('tabindex', '0');
    await expect(list).toHaveAttribute('aria-label', /.+/);
    expect(await list.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    await list.focus();
    await expect(list).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => list.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  });

  test('desktop: no extra tab stop when the cards sit in the grid', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await expect(page.locator('.hr-list')).not.toHaveAttribute('tabindex', /.*/);
  });
});
