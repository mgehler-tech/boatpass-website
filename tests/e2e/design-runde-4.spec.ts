import { test, expect } from '@playwright/test';

/**
 * Design-Runde 4 (23.12.2026): Lade- und Fehlerzustand im Fragebogen, Rückmeldung
 * im Selbsttest ohne Farbhinweis, Kopfzeile auf sehr schmalen Bildschirmen.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

const PAPER = '/sbf-binnen-pruefungsfragen/fragebogen/';

test.describe('Fragebogen laden', () => {
  test('Ladefehler: Auswahl bleibt stehen, derselbe Knopf versucht es noch einmal', async ({ page }) => {
    let fail = true;
    await page.route(/\/catalog-data\//, r => (fail ? r.abort() : r.continue()));
    await page.goto(PAPER);
    const start = page.locator('[data-pt-start]');
    await start.click();
    await expect(page.locator('[data-pt-error]')).toContainText('konnten nicht geladen werden');
    await expect(page.locator('[data-pt-setup]')).toBeVisible();
    await expect(page.locator('[data-pt-bar]')).toBeHidden();
    await expect(start).toHaveText('Zufallsbogen starten');

    fail = false;
    await start.click();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
  });

  test('Langsame Verbindung: der Knopf sagt, dass geladen wird', async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>(res => { release = res; });
    await page.route(/\/catalog-data\//, async r => { await gate; await r.continue(); });
    await page.goto(PAPER);
    const start = page.locator('[data-pt-start]');
    await start.click();
    await expect(start).toHaveText('Fragen werden geladen …');
    await expect(start).toHaveAttribute('aria-busy', 'true');
    release();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
  });
});

test('Selbsttest nennt nach einer falschen Antwort den richtigen Buchstaben', async ({ page }) => {
  for (const [path, text] of [
    ['/sbf-binnen-pruefungsfragen/wetter-umwelt-sicherheit/', 'Leider falsch. Richtig ist Antwort '],
    ['/en/sbf-inland-exam-questions/weather-environment-safety/', 'Not quite. The correct answer is '],
  ]) {
    await page.goto(path);
    await page.locator('[data-cq-mode="test"]').click();
    const card = page.locator('[data-q]').first();
    await card.locator('.cq-a:not([data-correct]) .cq-pick').first().click();
    const key = (await card.locator('.cq-a[data-correct] .cq-key').textContent())!.trim();
    await expect(card.locator('.cq-verdict')).toHaveText(`${text}${key}.`);
  }
});

test('Menüknopf bleibt auch bei 280 und 195 px im Bild', async ({ page }) => {
  for (const width of [280, 195]) {
    await page.setViewportSize({ width, height: 653 });
    await page.goto('/app/');
    const box = (await page.locator('#mobile-menu-btn').boundingBox())!;
    expect(box.x + box.width, `${width} px`).toBeLessThanOrEqual(width);
    // DE|EN gehört auf jede Breite.
    await expect(page.locator('.lang-switcher')).toBeInViewport();
  }
});

test('Zugeklappte Menüzeilen sind gleich hoch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#mobile-menu-btn').click();
  const tops = await page.locator('#mobile-menu .mobile-nav-link').evaluateAll(els => els.map(e => e.getBoundingClientRect().top));
  const steps = tops.slice(1).map((t, i) => Math.round(t - tops[i]));
  expect(new Set(steps).size, steps.join(', ')).toBe(1);
});
