import { test, expect } from '@playwright/test';

/**
 * Bewegung auf Startseite und Scheinseiten: belebte
 * App-Screens im Lernweg, Quiz-Reaktionen, Übergänge zwischen Seiten.
 */
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

test('mit Bewegung: Balken in den App-Screens füllen sich', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('.hj-shot').first().scrollIntoViewIfNeeded();
  await expect(page.locator('.hj-step').first()).toHaveClass(/is-seen/);
});

test('reduzierte Bewegung: keine Deckel über den Screens, kein Übergang', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hj-live:visible')).toHaveCount(0);
  expect(await page.locator('.hh-panel').evaluate(e => getComputedStyle(e).getPropertyValue('view-transition-name'))).toMatch(/^(none|)$/);
});

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('die fertigen Screens stehen im HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hj-live:visible')).toHaveCount(0);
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
