import { test, expect, devices } from '@playwright/test';
import { PLAY_STORE_URL } from '../../src/data/stores';

// Only the UA/viewport/touch bits, not `defaultBrowserType` — the project
// always runs on chromium (see store-routing.spec.ts).
const { defaultBrowserType: _android, ...pixel7 } = devices['Pixel 7'];

/**
 * Android is the only device on which the generic app CTAs actually end at
 * Google Play: desktop gets the store chooser /app/ (conversion-journeys.spec)
 * and iPhone gets the App Store (mobile-conversion-journeys.spec). So far only
 * the homepage hero, the FAQ banner and a blog CTA were checked on Android
 * (store-routing.spec) — the Pricing, SBF Binnen, SBF See and License Finder
 * journeys never verified that an Android visitor ends on the Play Store.
 *
 * The License Finder result is injected after load and picks its store link
 * itself, so it is a separate code path from the BaseLayout device switch.
 */
const PLAY = `a[href="${PLAY_STORE_URL}"]`;
const NOT_PLAY = 'a[href="/app/"], a[href*="apps.apple.com"]:not([data-store])';

test.describe('Android Homepage → Pricing → Play Store CTA', () => {
  test.use({ ...pixel7 });

  test('hamburger menu → Preise leads to pricing CTAs that open Google Play', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-platform', 'android');
    await page.locator('#mobile-menu-btn').click();
    await expect(page.locator('#mobile-menu')).toHaveClass(/open/);

    await page.locator('.mobile-nav-link', { hasText: 'Preise' }).click();
    await expect(page).toHaveURL(/#pricing$/);

    expect(await page.locator(`#pricing ${PLAY}`).count()).toBeGreaterThan(0);
    await expect(page.locator('#pricing').locator(NOT_PLAY)).toHaveCount(0);
  });

  // The bundle rows ("Paket holen") are the one pricing CTA that does NOT open
  // Google Play directly on Android: BaseLayout sends them to /app/?paket=…
  // first, which must stay open (no auto-redirect) and offer the Play badge.
  // NOT_PLAY above matches only the bare /app/, so this hop was never checked.
  for (const { paket, name, from } of [
    { paket: 'sbf', name: 'Binnen + See', from: '/#pricing' },
    { paket: 'funk', name: 'Funk', from: '/funkschein-app/#preise' },
  ]) {
    test(`bundle "${name}" → package chooser → Google Play badge`, async ({ page }) => {
      await page.route(/plausible\.io/, (route) => route.abort());
      await page.goto(from);
      const bundle = page.locator(`a.hp-row--bundle[data-paket="${paket}"]`);
      await expect(bundle).toHaveAttribute('href', `/app/?paket=${paket}`);
      await bundle.click();

      await expect(page).toHaveURL(new RegExp(`/app/\\?paket=${paket}$`));
      await expect(page.locator('main h1:visible')).toContainText(name);
      await expect(page.locator('#ac-badge-play')).toBeVisible();
      await expect(page.locator('#ac-badge-play')).toHaveAttribute('href', PLAY_STORE_URL);
      // The package view must not redirect away before the visitor sees the price.
      await page.waitForTimeout(1200);
      await expect(page).toHaveURL(new RegExp(`/app/\\?paket=${paket}$`));
    });
  }
});

for (const { name, href } of [
  { name: 'SBF Binnen', href: '/sbf-binnen/' },
  { name: 'SBF See', href: '/sbf-see/' },
]) {
  test.describe(`Android Navigation → ${name} → Play Store CTA`, () => {
    test.use({ ...pixel7 });

    test(`hamburger menu → Führerscheine accordion leads to ${name} with a Google Play CTA`, async ({ page }) => {
      await page.goto('/');
      await page.locator('#mobile-menu-btn').click();
      await expect(page.locator('#mobile-menu')).toHaveClass(/open/);

      await page.locator('.mobile-accordion-trigger', { hasText: 'Führerscheine' }).click();
      const link = page.locator(`#mobile-acc-body a[href="${href}"]`);
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));

      await expect(page.locator(`main ${PLAY}`).first()).toBeVisible();
      // Der QR-Code im Abschlussband führt zu /app/, steht aber nur am Desktop im Bild.
      await expect(page.locator('main').locator(NOT_PLAY).filter({ visible: true })).toHaveCount(0);
    });
  });
}

test.describe('Android License Finder → Recommendation → Play Store CTA', () => {
  test.use({ ...pixel7 });

  test('configurator result shows Google Play prices and a Google Play CTA', async ({ page }) => {
    await page.goto('/tools/welcher-bootsfuehrerschein/');

    await page.locator('.cfg-opt', { hasText: 'Beides' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Nein' }).click();

    const result = page.locator('#cfg-result');
    await expect(result).toBeVisible();

    const recommendationLinks = result.locator('a.res-card');
    await expect(recommendationLinks).toHaveCount(2);
    await expect(result.locator('.res-bundle')).toContainText('16,98 €');

    // The injected result CTA must open Google Play directly on Android.
    await expect(result.locator(PLAY)).toHaveCount(1);
    await expect(result.locator(NOT_PLAY)).toHaveCount(0);

    // Next step: the recommendation card leads into the licence page.
    const firstHref = await recommendationLinks.first().getAttribute('href');
    await recommendationLinks.first().click();
    await expect(page).toHaveURL(new RegExp(`${firstHref}$`));
  });
});
