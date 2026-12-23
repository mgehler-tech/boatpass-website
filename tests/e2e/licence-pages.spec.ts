import { test, expect } from '@playwright/test';
import { expectMigrated, noInline } from './helpers/migrated';
import { displayRating, getBoatPassCombinedRating } from '../../src/data/apps';

const combined = getBoatPassCombinedRating()!;
const combinedDe = displayRating(combined.score, 'de');

/**
 * Premium-Politur, Runde 2b (Spec docs/superpowers/specs/2026-10-18-premium-round-2-design.md,
 * Abschnitt 5.3): die fünf Lizenzseiten und die Führerschein-Übersicht (DE/EN)
 * auf Seitenkopf, Spaltenordnung und das pg-Vokabular der Startseiten-Sprache.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});


test.describe('Seitenkopf', () => {
  test('SBF Binnen: Archivo-Titel bündig zum Logo, Store-Button mit einem Symbol, Bewertung', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sbf-binnen/');
    const title = page.locator('h1.pg-title');
    await expect(title).toContainText('SBF Binnen lernen');
    expect(await title.evaluate(el => getComputedStyle(el).fontFamily)).toMatch(/Archivo/);
    const logo = (await page.locator('.logo-link').boundingBox())!;
    expect(Math.abs((await title.boundingBox())!.x - logo.x)).toBeLessThanOrEqual(1);
    // Brotkrumen statt Oberzeile (N1): Weg nach oben verlinkt, aktuelle Seite zuletzt.
    const crumbs = page.locator('.pg-crumbs li');
    await expect(crumbs).toHaveText(['Start', 'Führerscheine', 'Sportbootführerschein Binnen']);
    await expect(crumbs.nth(1).locator('a')).toHaveAttribute('href', '/fuehrerscheine/');
    await expect(crumbs.last().locator('[aria-current="page"]')).toHaveCount(1);
    const cta = page.locator('.pg-actions a[data-cta-position="page-head"]');
    await expect(cta).toHaveAttribute('href', '/app/');
    await expect(cta.locator('.h-off-android')).toBeVisible();
    await expect(cta.locator('.h-on-android')).toBeHidden();
    await expect(page.locator('.pg-actions .hh-rating')).toContainText(combinedDe);
    await expect(page.locator('main a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
  test('Archivo wird auf allen Seiten des Systems vorgeladen', async ({ page }) => {
    // Ohne Preload startet die 90-KB-Schrift erst nach dem CSS und schiebt den LCP (Lighthouse +750 ms).
    await page.goto('/sbf-binnen/');
    await expect(page.locator('head link[rel="preload"][as="font"][href*="archivo"]')).toHaveCount(1);
    await page.goto('/en/licenses/');
    await expect(page.locator('head link[rel="preload"][as="font"][href*="archivo"]')).toHaveCount(1);
    await page.goto('/blog/');
    await expect(page.locator('head link[rel="preload"][as="font"][href*="archivo"]')).toHaveCount(1);
    await page.goto('/app/'); // seit dem Design-Audit 2026-11-30 auf demselben System
    await expect(page.locator('head link[rel="preload"][as="font"][href*="archivo"]')).toHaveCount(1);
  });
  test('Archivo lädt auf Lizenzseiten mit swap (Entscheidung des Inhabers, wie die Startseite)', async ({ page }) => {
    // Lighthouse-Delta ist simulierte Schriftübertragung und unabhängig von font-display;
    // der Inhaber hat sich am 2026-10-21 für swap entschieden: Archivo immer, mit Schriftwechsel.
    await page.goto('/sbf-binnen/');
    const displays = await page.evaluate(() => [...document.fonts].filter(f => f.family.includes('Archivo Variable')).map(f => f.display));
    expect(displays.length).toBeGreaterThan(0);
    expect(new Set(displays)).toEqual(new Set(['swap']));
    // Bleibt Archivo aus (kalter Besuch), greift die angepasste Ersatzschrift (brand.css, Audit 2, R3): gleiche Maße, kein Sprung.
    expect(await page.locator('h1.pg-title').evaluate(el => getComputedStyle(el).fontFamily)).toMatch(/Archivo Variable"?,\s*"?Archivo Ersatz/);
    await page.goto('/');
    const home = await page.evaluate(() => [...document.fonts].filter(f => f.family.includes('Archivo Variable')).map(f => f.display));
    expect(home).toContain('swap');
  });
  test('Startseite behält ihre Bewertungszeile', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hh-actions .hh-rating')).toContainText(`${combined.ratings} Bewertungen`);
    await expect(page.locator('.hh-actions .hh-rating')).toContainText(combinedDe);
  });
});

test.describe('Spaltenordnung', () => {
  test('Abschnittsnavigation klebt rechts (1280x620), Fakten stehen als Leiste unter dem Kopf', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 620 });
    await page.goto('/sbf-binnen/');
    const aside = page.locator('.pg-aside');
    const main = page.locator('.pg-main');
    expect(await aside.evaluate(el => getComputedStyle(el).position)).toBe('sticky');
    // Erst nach dem Scrollen klebt die Leiste; dann muss sie ganz ins flache Fenster passen.
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(300);
    const a = (await aside.boundingBox())!;
    const m = (await main.boundingBox())!;
    expect(a.x).toBeGreaterThan(m.x + m.width);
    expect(a.y).toBeGreaterThanOrEqual(80);
    expect(a.y + a.height).toBeLessThanOrEqual(620);
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await aside.locator('.pg-toc a').count()).toBeGreaterThanOrEqual(6);
    const strip = page.locator('dl.pg-strip');
    await expect(strip.locator('dt')).toHaveCount(5);
    await expect(strip).toContainText('130,78');
    // Ein Store-Button im Kopf, keiner in der Seitenleiste (N4).
    await expect(page.locator('a[data-cta-position="page-aside"]')).toHaveCount(0);
    await page.setViewportSize({ width: 375, height: 812 });
    // Am Handy steht dort nur die zugeklappte Zeile „Inhalt“.
    await expect(aside.locator('.pg-toc')).toBeHidden();
    await expect(aside.locator('.pg-toc-m')).toBeVisible();
    await expect(aside.locator('.pg-toc-m')).not.toHaveAttribute('open', '');
    const s2 = (await strip.boundingBox())!;
    const m2 = (await main.boundingBox())!;
    expect(s2.y + s2.height).toBeLessThanOrEqual(m2.y);
  });

  test('ohne JavaScript bleibt am Handy keine leere Spalte vor dem Text', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.route(/plausible\.io/, r => r.abort());
    await page.goto('/sbf-binnen/');
    await expect(page.locator('.pg-aside')).toHaveCSS('display', 'none');
    await ctx.close();
  });

  test('Abschnittsnavigation: Sprung markiert den Abschnitt, am Seitenende den letzten', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/sbf-binnen/');
    const links = page.locator('.pg-toc a');
    await expect(page.locator('.pg-toc a[aria-current]')).toHaveCount(0);
    await links.nth(2).click();
    await expect(links.nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.pg-toc a[aria-current]')).toHaveCount(1);
  });
});

test.describe('SBF Binnen vollständig', () => {
  test('keine Inline-Farben, keine Pfeilzeichen, Bausteine vorhanden', async ({ page }) => {
    await page.goto('/sbf-binnen/');
    await expect(page.locator(noInline)).toHaveCount(0);
    expect(await page.locator('main').innerText()).not.toMatch(/[→▶]/);
    await expect(page.locator('.pg-main .pg-answer')).toHaveCount(1);
    await expect(page.locator('.pg-main > .pg-section').first().locator('.pg-answer')).toHaveCount(1);
    // Die Prüfungszahlen stehen nur noch in der Faktenleiste (L2).
    await expect(page.locator('.pg-cards--4')).toHaveCount(0);
    await expect(page.locator('.pg-table table')).toHaveCount(1);
    await expect(page.locator('.pg-table thead th').first()).toHaveText('Merkmal');
    await expect(page.locator('.pg-faq .pg-faq-item')).toHaveCount(5);
    // Runde 3: erst die Themen (Basisfragen + 8, verlinkt: Audit 2, U11), dann „So hilft BoatPass" (4).
    await expect(page.locator('.pg-rows').nth(0).locator('a.pg-row')).toHaveCount(9);
    await expect(page.locator('.pg-rows').nth(1).locator('.pg-row')).toHaveCount(4);
    await expect(page.locator('.pg-section', { has: page.locator('h2', { hasText: 'Lernen nach Kategorie' }) }).locator('a.pg-row')).toHaveCount(9);
    // 6 statt 30: die lange Linkliste hat erschlagen, der Rest steht im Ratgeber (Design-Audit 28.11.2026).
    await expect(page.locator('.pg-section--related ul.pg-related a')).toHaveCount(6);
    await expect(page.locator('.pg-section--related ul.pg-related a').first()).toHaveAttribute('href', '/sbf-binnen-pruefungsfragen/');
    // Fahrschulen: eigene Stadtseiten als Liste, Google-Maps-Links gekennzeichnet daneben (L5).
    for (const a of await page.locator('.bsf-list a').all()) expect(await a.getAttribute('href')).toMatch(/^\/bootsfahrschulen\//);
    for (const a of await page.locator('.bsf-maps a').all()) {
      await expect(a.locator('svg')).toHaveCount(1);
      await expect(a.locator('.sr-only')).toContainText('Google Maps');
    }
  });
  test('Dark Mode über Tokens', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/sbf-binnen/');
    expect(await page.locator('.pg-card').first().evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(23, 29, 43)');
    expect(await page.locator('.pg-answer').evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgb(255, 255, 255)');
  });
  test('kein horizontaler Überlauf bei 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/sbf-binnen/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('Lizenzseiten: Produktabschnitt oben, kurze Linkliste', () => {
  // Design-Audit 28.11.2026: Besucher wollen zuerst wissen, ob die App die echten Fragen hat
  // und was sie kostet. Der Produktabschnitt folgt deshalb direkt auf „Auf den Punkt" und
  // „Was ist …"; die Linkliste am Ende bleibt bei höchstens sechs Einträgen plus Ratgeber-Link.
  for (const [path, blog, product] of [
    ['/sbf-binnen/', '/blog/', 'So hilft BoatPass beim SBF Binnen'],
    ['/sbf-see/', '/blog/', 'So hilft BoatPass beim SBF See'],
    ['/ubi/', '/blog/', 'So hilft BoatPass beim UBI'],
    ['/src/', '/blog/', 'So hilft BoatPass beim SRC'],
    ['/lrc/', '/blog/', 'So hilft BoatPass beim LRC'],
    ['/en/sbf-inland/', '/en/blog/', 'How BoatPass helps with the SBF Inland'],
    ['/en/sbf-coastal/', '/en/blog/', 'How BoatPass helps with the SBF Coastal'],
    ['/en/ubi/', '/en/blog/', 'How BoatPass helps with the UBI'],
    ['/en/src/', '/en/blog/', 'How BoatPass helps with the SRC'],
    ['/en/lrc/', '/en/blog/', 'How BoatPass helps with the LRC'],
  ] as const) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const sections = page.locator('.pg-main > .pg-section');
      // „Auf den Punkt" steht im ersten Abschnitt statt in einem eigenen (Audit 2, R6).
      await expect(sections.nth(0).locator('.pg-answer')).toHaveCount(1);
      await expect(sections.nth(0).locator('h2.pg-h2')).toHaveText(/^(Was ist|What is)/);
      // SBF-Seiten: dazwischen die Themen des Katalogs (Runde 3).
      const topics = /sbf-/.test(path);
      if (topics) await expect(sections.nth(1).locator('h2.pg-h2')).toHaveText(/^(Lernen nach Kategorie|Learn by category)$/);
      await expect(sections.nth(topics ? 2 : 1).locator('h2.pg-h2')).toHaveText(product);
      const related = page.locator('.pg-section--related');
      await expect(related.locator('ul.pg-related a')).toHaveCount(6);
      await expect(related.locator(`a.pg-link[href="${blog}"]`)).toHaveCount(1);
    });
  }
});

test.describe('Lizenzseiten migriert', () => {
  test('SBF See (DE)', async ({ page }) => {
    await expectMigrated(page, '/sbf-see/', { h1: /SBF See lernen/, facts: 5, strip: true });
    await expect(page.locator('dl.pg-strip')).toContainText('148,38');
    // FAQ-Markup wie auf allen anderen Seiten (Review-Befund: See/Coastal hatten pg-card).
    await expect(page.locator('.pg-faq .pg-card')).toHaveCount(0);
    expect(await page.locator('.pg-faq .pg-faq-item').count()).toBeGreaterThanOrEqual(3);
    await page.goto('/en/sbf-coastal/');
    await expect(page.locator('.pg-faq .pg-card')).toHaveCount(0);
    expect(await page.locator('.pg-faq .pg-faq-item').count()).toBeGreaterThanOrEqual(3);
  });
  test('SBF Inland (EN)', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-inland/', { h1: /Learn SBF Inland/, facts: 5, strip: true });
    await expect(page.locator('.pg-crumbs li').last()).toHaveText('Inland Boating Licence');
  });
  test('SBF Coastal (EN)', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-coastal/', { h1: /Learn SBF Coastal/, facts: 5, strip: true });
  });
  test('UBI (DE)', async ({ page }) => {
    await expectMigrated(page, '/ubi/', { h1: /UBI lernen/, facts: 5, strip: true });
    await expect(page.locator('dl.pg-strip')).toContainText('108,71');
  });
  test('SRC (DE)', async ({ page }) => {
    await expectMigrated(page, '/src/', { h1: /SRC lernen/, facts: 5, strip: true });
  });
  test('LRC (DE)', async ({ page }) => {
    await expectMigrated(page, '/lrc/', { h1: /LRC lernen/, facts: 5, strip: true });
  });
  test('UBI (EN)', async ({ page }) => {
    await expectMigrated(page, '/en/ubi/', { h1: /UBI/, facts: 5, strip: true });
    await expect(page.locator('.pg-practice h2.pg-h2')).toContainText('Afraid of radio');
  });
  test('SRC (EN)', async ({ page }) => {
    await expectMigrated(page, '/en/src/', { h1: /SRC/, facts: 5, strip: true });
    await expect(page.locator('.pg-practice')).toHaveCount(1);
  });
  test('LRC (EN)', async ({ page }) => {
    await expectMigrated(page, '/en/lrc/', { h1: /LRC/, facts: 5, strip: true });
    await expect(page.locator('.pg-practice')).toHaveCount(1);
  });
});

test.describe('Führerschein-Übersicht', () => {
  for (const [path, h1, banner] of [['/fuehrerscheine/', /Welcher Schein/, 'Finder'], ['/en/licenses/', /Which licen/i, 'finder']] as const) {
    test(`${path}: breite Spalte, Finder-Banner ohne Verlauf, Lizenzkarten auf Tokens`, async ({ page }) => {
      await expectMigrated(page, path, { h1, facts: 0, cta: false });
      // Breite Variante: der Inhalt nutzt die ganze Containerbreite (1240 px), nicht die Lesespalte.
      await page.setViewportSize({ width: 1440, height: 900 });
      expect((await page.locator('.pg-layout--wide .pg-main').boundingBox())!.width).toBeGreaterThanOrEqual(1100);
      const bannerEl = page.locator('a.pg-banner');
      await expect(bannerEl).toHaveCount(1);
      await expect(bannerEl).toContainText(new RegExp(banner, 'i'));
      expect(await bannerEl.evaluate(el => getComputedStyle(el).backgroundImage)).toBe('none');
      // Zwei große Scheine mit Foto, drei Funkzeugnisse als Liste, kein Icon-Raster (S7).
      const cards = page.locator('a.lo-card');
      await expect(cards).toHaveCount(2);
      // Je Karte ein Bild, das nur die passende Fassung lädt (Audit 3, E1).
      await expect(cards.locator('picture.theme-picture img')).toHaveCount(2);
      await expect(page.locator('.pg-lrows a')).toHaveCount(3);
      await expect(page.locator('.pg-section--related ul.pg-related a')).toHaveCount(6);
      // Kartenfarben kommen aus den Tokens: im Dunkelmodus ist die Karte dunkel.
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.reload();
      expect(await cards.first().evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(23, 29, 43)');
      const photo = cards.first().locator('picture.theme-picture img');
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/dusk/);
    });
  }
});

test.describe('Funkseiten EN: Badge und Modul-Karte', () => {
  test('UBI (EN): Badge mit Preis, Modul-Karte, drei Store-Links auf /en/app/', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/en/ubi/');
    await expect(page.locator('.pg-head .pg-badge')).toBeVisible();
    await expect(page.locator('.pg-head .pg-badge')).toContainText('€');
    await expect(page.locator('.rq a[data-cta-position="page-module"]')).toBeVisible();
    // Ohne den QR-Code im Abschlussband, der erst ab 900 px Breite steht.
    await expect(page.locator('main a[href="/en/app/"]').filter({ visible: true })).toHaveCount(3);
    await expect(page.locator('main a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
});

test.describe('Funkseiten: Badge und Modul-Karte', () => {
  test('UBI: Badge mit Preis im Kopf (375px), Fragen mit Preis, drei Store-Links', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/ubi/');
    await expect(page.locator('.pg-head .pg-badge')).toBeVisible();
    await expect(page.locator('.pg-head .pg-badge')).toContainText('€');
    // Seit Runde 3 statt des Kastens „Jetzt verfügbar“: fünf amtliche Fragen mit Preis und Knopf.
    await expect(page.locator('.pg-cta')).toHaveCount(0);
    const cta = page.locator('.rq');
    await expect(cta.locator('h2')).toContainText('fünf amtliche Fragen zum UBI');
    await expect(cta.locator('.rq-price')).toContainText('€');
    await expect(cta.locator('a[data-cta-position="page-module"]')).toBeVisible();
    // Geräteweiche entscheidet nach User-Agent, nicht nach Breite: Playwright-Chromium ist „desktop",
    // die drei generischen Play-Links (Kopf, Modul, Abschluss) stehen deshalb auf /app/.
    // Ohne den QR-Code im Abschlussband, der erst ab 900 px Breite steht.
    await expect(page.locator('main a[href="/app/"]').filter({ visible: true })).toHaveCount(3);
    await expect(page.locator('main a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
  test('SRC: Vergleichskarten und Gebührenliste; UBI: Gesamtzeile', async ({ page }) => {
    await page.goto('/src/');
    await expect(page.locator('.funk-compare-grid .pg-card')).toHaveCount(3);
    await expect(page.locator('.funk-compare-grid .pg-card--current')).toHaveCount(1);
    await expect(page.locator('.pg-fees .pg-fee')).toHaveCount(2);
    await expect(page.locator('.pg-fees')).toContainText('ca. 128 €');
    await page.goto('/ubi/');
    await expect(page.locator('.pg-fees .pg-fee')).toHaveCount(4);
    await expect(page.locator('.pg-fees .pg-fee--total')).toContainText('108,71 €');
    await expect(page.locator('.pg-kvs .pg-kv')).toHaveCount(2);
  });
});

test.describe('PracticeBridge', () => {
  test('DE rendert den Baustein ohne Inline-Farben', async ({ page }) => {
    await page.goto('/src/');
    const de = page.locator('.pg-practice');
    await expect(de).toHaveCount(1);
    await expect(de.locator('.pg-row')).toHaveCount(3);
    await expect(de.locator('[style*="#1A1F36"], [style*="background:white"], [style*="#3366FF"], [style*="#4B5563"]')).toHaveCount(0);
    await expect(de.locator('h2.pg-h2')).toContainText('Angst vorm Sprechfunk');
  });
  test('EN nutzt denselben Baustein', async ({ page }) => {
    await page.goto('/en/src/');
    const en = page.locator('.pg-practice');
    await expect(en).toHaveCount(1);
    await expect(en.locator('h2.pg-h2')).toContainText('Afraid of radio');
  });
});

// Neue Navigationsaufgaben mit Lagekarte (Dezember 2026): je Stelle eigene
// Plausible-Position, App-Screen der Lagekarte, nicht im Seiteninhaltsverzeichnis.
test.describe('NavChartPromo', () => {
  const pages = [
    { path: '/sbf-see/', pos: 'sbf-see-lagekarte', title: 'Navigationsaufgaben mit Lagekarte' },
    { path: '/en/sbf-coastal/', pos: 'sbf-see-lagekarte', title: 'Navigation tasks with an area overview' },
    { path: '/sbf-see-navigationsaufgaben/', pos: 'nav-page-lagekarte', title: 'Navigationsaufgaben mit Lagekarte' },
    { path: '/en/sbf-coastal-navigation-tasks/', pos: 'nav-page-lagekarte', title: 'Navigation tasks with an area overview' },
    { path: '/sbf-see-app/', pos: 'sbf-see-app-lagekarte', title: 'Navigationsaufgaben mit Lagekarte' },
    { path: '/en/sbf-coastal-app/', pos: 'sbf-see-app-lagekarte', title: 'Navigation tasks with an area overview' },
  ];
  for (const p of pages) {
    test(`${p.path} zeigt den Hinweis mit eigener Position`, async ({ page }) => {
      await page.goto(p.path);
      const promo = page.locator('.ncp');
      await expect(promo).toHaveCount(1);
      await expect(promo).toHaveAttribute('data-cta-position', p.pos);
      await expect(promo.locator('.ncp-title')).toHaveText(p.title);
      await expect(promo.locator('.pg-row')).toHaveCount(4);
      await expect(promo.locator('.ncp-shot img')).toHaveAttribute('alt', /Lösungsweg auf der Karte|solution on the chart/);
      await expect(page.locator('[data-pg-toc] li', { hasText: p.title })).toHaveCount(0);
    });
  }
  test('Kartenartikel im Blog nutzen den Karten-Hinweis, andere den allgemeinen', async ({ page }) => {
    await page.goto('/blog/kursumrechnung-sbf-see/');
    await expect(page.locator('#blog-inline-cta')).toContainText('Navigationsaufgaben mit Lagekarte');
    await expect(page.locator('#blog-inline-cta-play')).toHaveAttribute('data-cta-position', 'blog-inline-lagekarte');
    await page.goto('/en/blog/how-to-read-a-nautical-chart/');
    await expect(page.locator('#blog-inline-cta-play')).toHaveAttribute('data-cta-position', 'blog-inline-lagekarte');
    await page.goto('/blog/5-tipps-sbf-bestehen/');
    await expect(page.locator('#blog-inline-cta-play')).toHaveAttribute('data-cta-position', 'blog-inline');
  });
});

test('Schein-Karten der Übersicht zeigen den vorgesehenen Bildausschnitt, nicht den Himmel', async ({ page }) => {
  for (const path of ['/fuehrerscheine/', '/en/licenses/']) {
    await page.goto(path);
    const photo = page.locator('.lo-photo img');
    await expect(photo).toHaveCount(2);
    for (const img of await photo.all()) {
      await expect(img).toHaveCSS('object-fit', 'cover');
      const [i, box] = [(await img.boundingBox())!, (await img.locator('xpath=ancestor::*[contains(@class,"lo-photo")]').boundingBox())!];
      expect(Math.abs(i.height - box.height), path).toBeLessThanOrEqual(1);
    }
  }
});
