import { test, expect, type Locator } from '@playwright/test';

/**
 * UX-Audit 2026-11-28 (P3): dekorative Verläufe → flache Flächen. Verläufe sind
 * laut PRODUCT.md Anti-Referenz. Geprüft werden der Abschluss-Banner der
 * Unterseiten (CtaBanner) und der Hinweis im BoatSchoolFinder, jeweils hell und
 * dunkel, inklusive AA-Kontrast der Banner-Texte und unveränderter CTA-Haken.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

/** Kontrast nach WCAG 2.x aus zwei berechneten rgb()-Werten. */
function contrast(fg: string, bg: string): number {
  const lum = (c: string) => {
    const [r, g, b] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const css = (loc: Locator, prop: string, pseudo?: string) =>
  loc.evaluate((el, [p, ps]) => getComputedStyle(el, ps || null).getPropertyValue(p as string), [prop, pseudo ?? ''] as const);

for (const scheme of ['light', 'dark'] as const) {
  test(`CtaBanner flach und AA-lesbar (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sbf-binnen/');
    const card = page.locator('.cta-banner-card');
    await card.scrollIntoViewIfNeeded();
    expect(await css(card, 'background-image')).toBe('none');
    // Kein Glanzkreis mehr (::before war ein radialer Verlauf).
    expect(await css(card, 'content', '::before')).toMatch(/^(none|normal)$/);
    const bg = await css(card, 'background-color');
    expect(bg).toBe(scheme === 'light' ? 'rgb(11, 21, 48)' : 'rgb(23, 36, 71)');
    for (const sel of ['.cta-banner-title', '.cta-banner-subtitle', '.cta-banner-platforms']) {
      expect(contrast(await css(page.locator(sel), 'color'), bg), sel).toBeGreaterThanOrEqual(4.5);
    }
    const btn = page.locator('#cta-banner-play');
    expect(await css(btn, 'background-image')).toBe('none');
    expect(contrast(await css(btn, 'color'), await css(btn, 'background-color'))).toBeGreaterThanOrEqual(4.5);
    // Tracking-Position bleibt; Store-Weiche schreibt am Desktop auf die Auswahlseite um.
    await expect(btn).toHaveAttribute('data-cta-position', 'bottom-banner');
    await expect(btn).toHaveAttribute('href', '/app/');
  });
}

test('CtaBanner steht auf denselben Kanten wie Kopf und Logo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sbf-binnen/');
  const logo = (await page.locator('.logo-link').boundingBox())!;
  const card = (await page.locator('.cta-banner-card').boundingBox())!;
  expect(Math.abs(card.x - logo.x)).toBeLessThanOrEqual(1);
});

test('CtaBanner mobil: Button volle Breite, kein Überlauf (375 px)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/sbf-binnen/');
  const card = (await page.locator('.cta-banner-card').boundingBox())!;
  const btn = (await page.locator('#cta-banner-play').boundingBox())!;
  expect(btn.width).toBeGreaterThan(card.width - 60);
  expect(btn.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`BoatSchoolFinder-Hinweis als flache Fläche (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/sbf-binnen/');
    const note = page.locator('.bsf-note');
    expect(await css(note, 'background-image')).toBe('none');
    // --h-paper-2 hell bzw. dunkel
    expect(await css(note, 'background-color')).toBe(scheme === 'light' ? 'rgb(230, 236, 245)' : 'rgb(20, 25, 38)');
    const text = page.locator('.bsf-note-text');
    expect(contrast(await css(text, 'color'), await css(note, 'background-color'))).toBeGreaterThanOrEqual(4.5);
    await expect(page.locator('.boat-school-finder [style]')).toHaveCount(0);
  });
}
