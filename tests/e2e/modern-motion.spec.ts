import { test, expect } from '@playwright/test';

/**
 * Bewegung auf Startseite und Scheinseiten: belebte
 * App-Screens im Lernweg, Quiz-Reaktionen, Übergänge zwischen Seiten.
 */
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

test('mit Bewegung: Balken in den Ausschnitten füllen sich erst im Bild', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cut = page.locator('.hj-exam .hj-cut');
  await expect(cut).not.toHaveClass(/is-seen/);
  await cut.scrollIntoViewIfNeeded();
  await expect(cut).toHaveClass(/is-seen/);
  await expect.poll(() => cut.locator('.hj-lids i').last().evaluate(e => getComputedStyle(e).transform)).toBe('matrix(0, 0, 0, 1, 0, 0)');
});

test('reduzierte Bewegung: keine Deckel über den Screens, kein Übergang', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hj-lids:visible')).toHaveCount(0);
  expect(await page.locator('.hh-panel').evaluate(e => getComputedStyle(e).getPropertyValue('view-transition-name'))).toMatch(/^(none|)$/);
});

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('die fertigen Screens stehen im HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hj-lids:visible')).toHaveCount(0);
  });
});

for (const [from, link, to] of [['/fuehrerscheine/', '.lo-card', '/sbf-binnen/'], ['/', '#pricing a.hp-row', '/sbf-binnen/'], ['/en/licenses/', '.lo-card', '/en/sbf-inland/']]) {
  test(`Seitenübergang ${from} → ${to}, jeder Name nur einmal je Seite`, async ({ page }) => {
    await page.addInitScript(() => addEventListener('pagereveal', e => { sessionStorage.vt = (e as Event & { viewTransition?: unknown }).viewTransition ? 'ja' : 'nein'; }));
    const unique = () => page.evaluate(() => {
      const n = [...document.querySelectorAll('[data-vt]')].map(e => e.getAttribute('data-vt'));
      return n.length > 0 && new Set(n).size === n.length;
    });
    await page.goto(from);
    expect(await unique()).toBe(true);
    await page.locator(link).first().click();
    await page.waitForURL(`**${to}`);
    await expect.poll(() => page.evaluate(() => sessionStorage.vt)).toBe('ja');
    expect(await unique()).toBe(true);
  });
}
