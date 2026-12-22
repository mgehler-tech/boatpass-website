import { test, expect, type Page } from '@playwright/test';

/**
 * Blog-Übersicht als redaktionelle Liste (Datum · Kategorie · Lesezeit, Titel,
 * Teaser) mit "Mehr laden", Suche und Kategorie-Filter über alle Artikel, sowie
 * das Inhaltsverzeichnis der Artikel (UX-Audit 2026-11-28, P3).
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

const rows = (page: Page) => page.locator('#blog-list > li');
const visibleRows = (page: Page) => page.locator('#blog-list > li:visible');

for (const { path, more, chip, about } of [
  { path: '/blog/', more: 'Mehr laden', chip: 'Navigation', about: '/ueber-uns/' },
  { path: '/en/blog/', more: 'Load more', chip: 'Navigation', about: '/en/about/' },
]) {
  test.describe(`Blog-Übersicht ${path}`, () => {
    test('zeigt eine erste Tranche als Liste, "Mehr laden" blendet den Rest ein', async ({ page }) => {
      await page.goto(path);
      const total = await rows(page).count();
      expect(total).toBeGreaterThan(12);
      await expect(visibleRows(page)).toHaveCount(12);

      // Der neueste Artikel steht als Aufmacher über der Liste und dort nicht noch einmal (B1).
      const lead = page.locator('.blog-lead-title a');
      await expect(lead).toHaveAttribute('href', (await rows(page).first().locator('h3 a').getAttribute('href'))!);
      // Foto nur, wenn es zum Thema passt (Audit 2, R20).
      expect(await page.locator('.blog-lead img').count()).toBeLessThanOrEqual(1);
      await expect(rows(page).first()).toBeHidden();

      // Zeile statt Karte: Metazeile mit Datum, Titel als Link, kein Autoren-Avatar pro Zeile
      const first = rows(page).first();
      await expect(first.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      await expect(first.locator('h3 a')).toHaveAttribute('href', new RegExp(`^${path}[^/]+/$`));
      await expect(page.locator('#blog-list img')).toHaveCount(0);

      // Autorschaft einmal im Seitenkopf
      await expect(page.locator(`.blog-byline[href="${about}"]`)).toContainText('Marius Gehler');

      const button = page.locator('#blog-more');
      await expect(button).toBeVisible();
      await expect(button).toContainText(more);
      await expect(button).toContainText(String(total - 13));
      await button.click();
      await expect(visibleRows(page)).toHaveCount(total - 1);
      await expect(button).toBeHidden();
      // Fokus springt auf den ersten neu eingeblendeten Artikel
      await expect(rows(page).nth(13).locator('h3 a')).toBeFocused();
    });

    test('Suche findet auch Artikel außerhalb der ersten Tranche', async ({ page }) => {
      await page.goto(path);
      const last = rows(page).last();
      await expect(last).toBeHidden();
      const title = (await last.locator('h3 a').textContent())?.trim() ?? '';
      expect(title.length).toBeGreaterThan(0);

      await page.locator('#blog-search').fill(title);
      // Seit Runde 3 stehen die besten Treffer oben, die Zeile wandert also nach vorn.
      await expect(visibleRows(page).first().locator('h3 a')).toHaveText(title);
      await expect(page.locator('#blog-noresults')).toBeHidden();

      await page.locator('#blog-search').fill('zzzz-kein-treffer-zzzz');
      await expect(visibleRows(page)).toHaveCount(0);
      await expect(page.locator('#blog-noresults')).toBeVisible();
      await expect(page.locator('#blog-more')).toBeHidden();
    });

    test('Kategorie-Filter prüft alle Artikel und markiert den aktiven Chip', async ({ page }) => {
      await page.goto(path);
      const chipButton = page.locator('.cat-btn', { hasText: chip });
      const expected = Number(await chipButton.locator('.cat-count').textContent());
      await chipButton.click();
      await expect(chipButton).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.cat-btn[data-cat="all"]')).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('#blog-cat-desc')).toBeVisible();

      const shown = Math.min(expected, 12);
      await expect(visibleRows(page)).toHaveCount(shown);
      for (const tags of await visibleRows(page).evaluateAll(els => els.map(e => e.getAttribute('data-tags') ?? ''))) {
        expect(tags.split(',')).toContain(chip);
      }
      expect(page.url()).toMatch(/[?&](kategorie|category)=Navigation/);
    });

    test('Desktop: mitlaufende Seitenspalte verdeckt den Store-Knopf im Abschluss-Banner nicht (WCAG 2.4.11)', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path);
      const cta = page.locator('.blog-cta a').first();
      await cta.focus();
      await page.waitForTimeout(300);
      // Der fokussierte Knopf muss an jeder Stelle oben liegen, nicht unter der Aside.
      const covered = await cta.evaluate(a => {
        const r = a.getBoundingClientRect();
        const pts = [0.1, 0.5, 0.9].flatMap(fx => [0.2, 0.5, 0.8].map(fy => [r.left + r.width * fx, r.top + r.height * fy]));
        return pts.filter(([x, y]) => !a.contains(document.elementFromPoint(x, y))).length;
      });
      expect(covered).toBe(0);
      // Die Spalte läuft weiterhin mit.
      await page.evaluate(() => window.scrollTo(0, 1400));
      await expect.poll(() => page.locator('.blog-side-inner').evaluate(e => Math.round(e.getBoundingClientRect().top))).toBe(96);
    });
  });
}

test('EN-Übersicht bietet dieselben Kategorien wie DE (inkl. Safety und Practice)', async ({ page }) => {
  await page.goto('/en/blog/');
  await expect(page.locator('.cat-btn[data-cat="Safety"]')).toBeVisible();
  await expect(page.locator('.cat-btn[data-cat="Practice"]')).toBeVisible();
  // Jeder Artikel steht in der Liste (vorher fielen Kategorien ohne Cluster heraus)
  const listed = await rows(page).count();
  const itemList = await page.locator('script[type="application/ld+json"]').evaluateAll(els =>
    els.map(e => JSON.parse(e.textContent || '{}')).find(j => j['@type'] === 'CollectionPage'));
  expect(listed).toBe(itemList.mainEntity.numberOfItems);
});

test.describe('Blog-Übersicht ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('alle Artikel bleiben sichtbar, kein "Mehr laden"', async ({ page }) => {
    await page.goto('/blog/');
    const total = await rows(page).count();
    expect(total).toBeGreaterThan(12);
    await expect(visibleRows(page)).toHaveCount(total);
    await expect(page.locator('#blog-more')).toBeHidden();
  });
});

const LONG_ARTICLE = '/blog/sprechfunk-praxis-beispieldialoge-anruf-antwort/';

test.describe('Inhaltsverzeichnis im Artikel', () => {
  test('Desktop: mitlaufende Spalte aus den H2, aktiver Abschnitt markiert', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(LONG_ARTICLE);
    const rail = page.locator('nav.toc-rail');
    await expect(rail).toBeVisible();
    await expect(page.locator('details.toc-inline')).toBeHidden();

    const h2Count = await page.locator('.article-body h2').count();
    expect(h2Count).toBeGreaterThanOrEqual(4);
    const links = rail.locator('a');
    await expect(links).toHaveCount(h2Count);

    // Jeder Link zeigt auf eine vorhandene H2 im Artikeltext
    for (const href of await links.evaluateAll(els => els.map(e => e.getAttribute('href') ?? ''))) {
      expect(href.startsWith('#')).toBe(true);
      await expect(page.locator(`.article-body h2[id="${decodeURIComponent(href.slice(1))}"]`)).toHaveCount(1);
    }

    // Rail liegt rechts neben der Textspalte, nicht darüber
    const railBox = await rail.boundingBox();
    const bodyBox = await page.locator('.article-body').boundingBox();
    expect(railBox!.x).toBeGreaterThan(bodyBox!.x + bodyBox!.width);

    // Sprung: Überschrift landet unterhalb des fixierten Headers, Link wird aktiv
    const target = links.nth(2);
    const id = decodeURIComponent(((await target.getAttribute('href')) ?? '').slice(1));
    await target.click();
    const top = await page.locator(`[id="${id}"]`).evaluate(el => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(64);
    expect(top).toBeLessThan(140);
    await expect(target).toHaveAttribute('aria-current', 'true');
    await expect(rail.locator('a[aria-current]')).toHaveCount(1);
    // Die Spalte läuft mit (sticky) und bleibt im Bild
    await expect(rail.locator('.toc-rail-inner')).toBeInViewport();
  });

  test('Mobil: eingeklapptes "Inhalt" nach dem Artikelkopf', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(LONG_ARTICLE);
    await expect(page.locator('nav.toc-rail')).toBeHidden();
    const details = page.locator('details.toc-inline');
    await expect(details).toBeVisible();
    await expect(details).not.toHaveAttribute('open', '');
    await expect(details.locator('summary')).toContainText('Inhalt');
    await details.locator('summary').click();
    await expect(details.locator('a').first()).toBeVisible();

    // Keine horizontale Scrollbar durch das Verzeichnis
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('EN-Artikel: "Contents"', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/en/blog/marine-radio-in-practice-example-dialogues/');
    await expect(page.locator('details.toc-inline summary')).toContainText('Contents');
  });
});
