import { test, expect, type Page } from '@playwright/test';

/**
 * Kleine Verbesserungen der Startseite vom 27.12.2026: App-Leiste am Handy,
 * straffer Einstieg, Store-Badges im Lernweg, aufklappbare Rezensionen.
 */
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

const toSection = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' }));

for (const { platform, userAgent, path, store, label } of [
  { platform: 'iPhone', userAgent: IPHONE, path: '/', store: /apps\.apple\.com/, label: 'App laden' },
  { platform: 'Android', userAgent: ANDROID, path: '/en/', store: /play\.google\.com/, label: 'Get the app' },
]) {
  test.describe(`App-Leiste (${platform}, ${path})`, () => {
    test.use({ userAgent, viewport: { width: 390, height: 844 } });

    test('erscheint nach dem Einstieg, führt in den Store und weicht dem Schlussbereich', async ({ page }) => {
      await page.goto(path);
      const bar = page.locator('[data-home-bar]');
      await expect(bar).toBeHidden();
      await expect(bar).toHaveJSProperty('inert', true);
      await expect(page.locator('header .site-actions a.site-cta')).toBeHidden();

      await toSection(page, '.hr');
      await expect(bar).toBeVisible();
      await expect(bar).toHaveJSProperty('inert', false);
      const cta = bar.locator('a');
      await expect(cta).toContainText(label);
      await expect(cta).toHaveAttribute('href', store);
      await expect(cta).toHaveAttribute('data-cta-position', 'bar');
      expect((await cta.boundingBox())!.height).toBeGreaterThanOrEqual(44);

      await toSection(page, '.hx');
      await expect(bar).toBeHidden();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(bar).toBeHidden();
    });
  });
}

test.describe('Startseite am Handy', () => {
  test.use({ userAgent: IPHONE, viewport: { width: 390, height: 844 } });

  test('Frage und erste Antwort stehen im ersten Bild', async ({ page }) => {
    await page.goto('/');
    const answer = (await page.locator('.hh .hhq-answer:visible').first().boundingBox())!;
    expect(answer.y + answer.height).toBeLessThanOrEqual(844);
  });

  for (const width of [320, 360, 390]) {
    test(`Preise bleiben bei ${width}px in ihren Spalten`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      const over = await page.locator('.hp-plan').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
      expect(over).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('Startseite am Desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('keine Leiste, Store-Badges im Lernweg, drei Rezensionen, weitere auf Knopfdruck', async ({ page }) => {
    await page.goto('/');
    await toSection(page, '.hr');
    await expect(page.locator('[data-home-bar]')).toBeHidden();
    await expect(page.locator('header .site-actions a.site-cta')).toBeVisible();
    await expect(page.locator('.hj-get a')).toHaveCount(2);
    await expect(page.locator('.hj-get')).toBeVisible();

    const all = await page.locator('.hr-card').count();
    const more = await page.locator('.hr-card--more').count();
    await expect(page.locator('.hr-lead:visible')).toHaveCount(1);
    expect(all - more).toBe(2);
    await expect(page.locator('.hr-card:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'Weitere Rezensionen zeigen' }).click();
    await expect(page.locator('.hr-card:visible')).toHaveCount(all);
    await expect(page.locator('.hr-card--more').first()).toBeFocused();
  });
});
