import { test, expect } from '@playwright/test';
import { APP_STORE_PROVIDER_TOKEN, APP_STORE_URL, PLAY_STORE_URL } from '../../src/data/stores';

/**
 * Guards the business-critical paths from site entry to the app stores.
 * A broken link or missing CTA here has direct revenue impact, so these
 * journeys are covered independently of the Lighthouse SEO checks.
 *
 * Desktop (this project's default device): generic CTAs are rewritten by the
 * device switch in BaseLayout to the store chooser /app/, because a desktop
 * visitor cannot install from either store directly. Explicit store badges
 * (data-store) keep their store URL. Device-specific routing (iPhone → App
 * Store, Android → Google Play) is covered in store-routing.spec.ts.
 */
const CHOOSER = '/app/';

test.describe('Homepage → app CTA', () => {
  test('hero shows both store badges, closing CTA leads to the store chooser, footer badges link to both stores', async ({ page }) => {
    await page.goto('/');
    // Desktop: im Hero die Badges beider Stores statt des Geräte-Buttons, dazu der QR-Link.
    await expect(page.locator('#hero-cta-play')).toBeHidden();
    await expect(page.locator('#hero-badge-ios')).toBeVisible();
    await expect(page.locator('#hero-badge-ios')).toHaveAttribute('href', APP_STORE_URL);
    await expect(page.locator('#hero-badge-play')).toBeVisible();
    await expect(page.locator('#hero-badge-play')).toHaveAttribute('href', PLAY_STORE_URL);
    await expect(page.locator('.hh-qr')).toHaveAttribute('href', CHOOSER);
    await expect(page.locator('#final-cta-play')).toHaveAttribute('href', CHOOSER);

    await expect(page.locator('#footer-badge-ios')).toHaveAttribute('href', APP_STORE_URL);
    await expect(page.locator('#footer-badge-play')).toHaveAttribute('href', PLAY_STORE_URL);
  });
});

test.describe('Homepage quiz → Result → app CTA', () => {
  test('all ten app questions can be answered and end in a result with a working CTA', async ({ page }) => {
    await page.goto('/');
    const quiz = page.locator('[data-quiz]');
    await quiz.scrollIntoViewIfNeeded();
    await expect(quiz.locator('[data-item]')).toHaveCount(10);

    for (let i = 0; i < 10; i++) {
      const item = quiz.locator(`[data-item="${i}"]`);
      await expect(item).toBeVisible();
      await expect(quiz.locator('[data-counter-text]')).toHaveText(`Frage ${i + 1} von 10`);
      const correct = Number(await item.getAttribute('data-correct'));
      await item.locator('[data-answer]').nth(correct).click();
      await expect(item.locator('[data-verdict]')).toHaveText('Richtig!');
      await expect(item.locator('.hq-mnemo')).toBeVisible();
      await item.locator('[data-next]').click();
    }

    const result = quiz.locator('[data-result]');
    await expect(result).toBeVisible();
    await expect(result.locator('[data-result-score]')).toHaveText('10 von 10 richtig');
    await expect(result.locator(`a[href="${CHOOSER}"]`)).toBeVisible();

    await result.locator('[data-restart]').click();
    await expect(quiz.locator('[data-item="0"]')).toBeVisible();
    await expect(quiz.locator('.hq-seg.is-right, .hq-seg.is-wrong')).toHaveCount(0);
  });
});

test.describe('Homepage → Pricing → app CTA', () => {
  test('pricing section CTAs lead to the store chooser', async ({ page }) => {
    await page.goto('/');
    await page.locator('nav a', { hasText: 'Preise' }).first().click();
    await expect(page).toHaveURL(/#pricing$/);
    await expect(page.locator('#pricing')).toBeInViewport();

    const ctaLinks = page.locator(`#pricing a[href="${CHOOSER}"]`);
    expect(await ctaLinks.count()).toBeGreaterThan(0);
    // No generic CTA may still point straight at Google Play on desktop.
    await expect(page.locator('#pricing a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
});

test.describe('Navigation → SBF Binnen → app CTA', () => {
  test('mega menu leads to SBF Binnen with a working CTA', async ({ page }) => {
    await page.goto('/');
    await page.hover('#licenses-trigger');
    const link = page.locator('#licenses-menu a[href="/sbf-binnen/"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/sbf-binnen\/$/);

    await expect(page.locator(`main a[href="${CHOOSER}"]`).first()).toBeVisible();
    await expect(page.locator('main a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
});

test.describe('Navigation → SBF See → app CTA', () => {
  test('mega menu leads to SBF See with a working CTA', async ({ page }) => {
    await page.goto('/');
    await page.hover('#licenses-trigger');
    const link = page.locator('#licenses-menu a[href="/sbf-see/"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/sbf-see\/$/);

    await expect(page.locator(`main a[href="${CHOOSER}"]`).first()).toBeVisible();
    await expect(page.locator('main a[href*="play.google.com"]:not([data-store])')).toHaveCount(0);
  });
});

test.describe('Store chooser /app/', () => {
  test('a bio ref gives the App Store badge a campaign link with the provider token', async ({ page }) => {
    await page.goto(`${CHOOSER}?ref=ig_bio`);
    await expect(page.locator('#ac-badge-ios')).toHaveAttribute('href', `${APP_STORE_URL}${APP_STORE_URL.includes('?') ? '&' : '?'}pt=${APP_STORE_PROVIDER_TOKEN}&ct=ig_bio&mt=8`);
  });

  test('desktop visitors see both store badges and a QR code instead of a redirect', async ({ page }) => {
    await page.goto(CHOOSER);
    await expect(page).toHaveURL(/\/app\/$/);
    await expect(page.locator('#ac-badge-ios')).toHaveAttribute('href', APP_STORE_URL);
    await expect(page.locator('#ac-badge-play')).toHaveAttribute('href', PLAY_STORE_URL);
    // Drei Varianten stehen im Markup (allgemein, Binnen + See, Funk), genau eine ist sichtbar (Audit 3, K5).
    await expect(page.locator('.ac-qr svg:visible')).toHaveCount(1);
  });

  // The radio prices live on the radio app page, not in the homepage pricing
  // section. "Back to pricing" has to return to the price list that holds the
  // chosen package, otherwise the visitor loses the offer they came from.
  for (const { chooser, paket, back, prices } of [
    { chooser: '/app/', paket: 'sbf', back: 'Zurück zu den Preisen', prices: '/#pricing' },
    { chooser: '/app/', paket: 'funk', back: 'Zurück zu den Preisen', prices: '/funkschein-app/#preise' },
    { chooser: '/en/app/', paket: 'sbf', back: 'Back to pricing', prices: '/en/#pricing' },
    { chooser: '/en/app/', paket: 'funk', back: 'Back to pricing', prices: '/en/radio-certificate-app/#prices' },
  ]) {
    test(`${chooser}?paket=${paket}: back link returns to the price list with that package`, async ({ page }) => {
      await page.goto(`${chooser}?paket=${paket}`);
      const link = page.locator('.ac-back:visible');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveText(back);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${prices}$`));
      await expect(page.locator(new URL(prices, 'http://x').hash)).toBeInViewport();
      await expect(page.locator(`a.hp-row--bundle[data-paket="${paket}"]`)).toBeVisible();
    });
  }
});

test.describe('License Finder full flow → Recommendation → Next step', () => {
  test('completing the configurator yields a recommendation with a working next step', async ({ page }) => {
    await page.goto('/tools/welcher-bootsfuehrerschein/');

    await page.locator('.cfg-opt', { hasText: 'Küste (Nord- & Ostsee)' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Ja, küstennah' }).click();

    const result = page.locator('#cfg-result');
    await expect(result).toBeVisible();

    const recommendationLinks = result.locator('a.res-card');
    await expect(recommendationLinks).toHaveCount(2);

    // The result is rendered after load, so it picks its store link itself.
    await expect(result.locator(`a[href="${CHOOSER}"]`)).toHaveCount(1);

    // Follow the "next step" link into the recommended licence page.
    const firstHref = await recommendationLinks.first().getAttribute('href');
    await recommendationLinks.first().click();
    await expect(page).toHaveURL(new RegExp(`${firstHref}$`));
  });

  // Anyone boating both inland and coastal waters needs both licences, which
  // is also the only path that surfaces the SBF-Bundle upsell – a distinct,
  // revenue-relevant branch of the configurator that the single-licence
  // flow above never exercises.
  test('choosing both regions recommends both licences with the bundle upsell', async ({ page }) => {
    await page.goto('/tools/welcher-bootsfuehrerschein/');

    await page.locator('.cfg-opt', { hasText: 'Beides' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Nein' }).click();

    const result = page.locator('#cfg-result');
    await expect(result).toBeVisible();

    const recommendationLinks = result.locator('a.res-card');
    await expect(recommendationLinks).toHaveCount(2);
    await expect(recommendationLinks.filter({ hasText: 'SBF Binnen' })).toHaveAttribute('href', '/sbf-binnen/');
    await expect(recommendationLinks.filter({ hasText: 'SBF See' })).toHaveAttribute('href', '/sbf-see/');

    // Desktop shows the Google Play prices (16,98 € bundle).
    await expect(result.locator('.res-bundle')).toBeVisible();
    await expect(result.locator('.res-bundle')).toContainText('16,98 €');

    await expect(result.locator(`a[href="${CHOOSER}"]`)).toHaveCount(1);
  });

  // Every answer lives in the address (?revier=…&motor=…&funk=…), so a shared
  // or reloaded link must land on the same recommendation with its store CTA,
  // and "Zurück" / browser back must step back one question instead of
  // dumping the visitor at question 1 or off the page. None of this was
  // covered: a regression would silently cost every shared finder result.
  test('a shared result link restores the recommendation; back and restart navigate the steps', async ({ page }) => {
    await page.goto('/tools/welcher-bootsfuehrerschein/?revier=see&motor=ueber&funk=kueste');

    const result = page.locator('#cfg-result');
    await expect(result).toBeVisible();
    await expect(result.locator('a.res-card').filter({ hasText: 'SBF See' })).toHaveAttribute('href', '/sbf-see/');
    await expect(result.locator('a.res-card').filter({ hasText: 'SRC' })).toHaveAttribute('href', '/src/');
    await expect(result.locator('.res-actions a')).toHaveAttribute('href', CHOOSER);

    // Browser back from the result goes to question 3 with the earlier answers kept.
    await page.goto('/tools/welcher-bootsfuehrerschein/?revier=see&motor=ueber');
    await expect(page.locator('#cfg-progress')).toHaveText('Frage 3 von 3');
    await page.locator('.cfg-opt', { hasText: 'Ja, küstennah' }).click();
    await expect(result).toBeVisible();
    await page.goBack();
    await expect(result).toBeHidden();
    await expect(page.locator('#cfg-progress')).toHaveText('Frage 3 von 3');
    await expect(page).toHaveURL(/\?revier=see&motor=ueber$/);

    // The in-page back button steps back one more question.
    await page.locator('#cfg-back-btn').click();
    await expect(page.locator('#cfg-progress')).toHaveText('Frage 2 von 3');
    await expect(page).toHaveURL(/\?revier=see$/);

    // Finish again, then restart from the result clears every answer.
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Nein' }).click();
    await expect(result).toBeVisible();
    await result.locator('#cfg-restart').click();
    await expect(result).toBeHidden();
    await expect(page.locator('#cfg-progress')).toHaveText('Frage 1 von 3');
    await expect(page).toHaveURL(/\/tools\/welcher-bootsfuehrerschein\/$/);
  });

  // The result CTA is injected by the configurator script, so it sits outside
  // every statically tagged section. Without its own data-cta-position the
  // click tracking in BaseLayout files it under "other" and the finder's
  // contribution to store clicks cannot be told apart in Plausible.
  test('the result CTA reports its store click with the finder position', async ({ page }) => {
    // Keep the BaseLayout queue stub (window.plausible.q) instead of the real script.
    await page.route(/plausible\.io/, (route) => route.abort());
    await page.goto('/tools/welcher-bootsfuehrerschein/');

    await page.locator('.cfg-opt', { hasText: 'Binnengewässer' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Nein' }).click();

    const cta = page.locator('#cfg-result .res-actions a');
    await expect(cta).toHaveAttribute('href', CHOOSER);
    await expect(cta).toHaveAttribute('data-cta-position', 'finder-result');

    // Stay on the page so the queued event can be read back.
    await cta.evaluate((el) => el.addEventListener('click', (e) => e.preventDefault()));
    await cta.click();
    const events = await page.evaluate(() =>
      ((window as any).plausible.q || []).map((args: any) => [args[0], args[1]?.props?.position]),
    );
    expect(events).toContainEqual(['app_chooser_click', 'finder-result']);
  });
});
