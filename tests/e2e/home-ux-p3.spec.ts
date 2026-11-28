import { test, expect, type Page } from '@playwright/test';

/**
 * UX-Audit 2026-11-28 (P3), Startseite: Footer setzt ohne Streifen an den
 * dunklen Abschluss an, Lernweg ohne harte Linien und am Handy kompakt,
 * lesbare Kleinschrift im Hero-Quiz und am Preishinweis, Abschluss-CTA ohne
 * Loch zwischen Titel und Text.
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

const px = (page: Page, sel: string, prop = 'font-size') =>
  page.locator(sel).first().evaluate((el, p) => parseFloat(getComputedStyle(el).getPropertyValue(p)), prop);

test.describe('Footer nach dem dunklen Abschluss', () => {
  for (const vp of [{ w: 1440, h: 900 }, { w: 375, h: 812 }]) {
    for (const path of ['/', '/en/']) {
      test(`kein Streifen zwischen Abschluss und Footer (${path}, ${vp.w}px)`, async ({ page }) => {
        await page.setViewportSize({ width: vp.w, height: vp.h });
        await page.goto(path);
        const gap = await page.evaluate(() => {
          const hx = document.querySelector('.hx')!.getBoundingClientRect();
          const footer = document.querySelector('.site-footer')!.getBoundingClientRect();
          return footer.top - hx.bottom;
        });
        expect(Math.abs(gap)).toBeLessThan(1);
        await expect(page.locator('.site-footer')).toHaveCSS('margin-top', '0px');
      });
    }
  }
  test('Unterseiten ohne vollflächigen Abschluss behalten den Abstand', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sbf-binnen/');
    expect(await px(page, '.site-footer', 'margin-top')).toBeGreaterThan(0);
  });
});

test.describe('Lernweg ohne harte Linien', () => {
  test('keine Fortschrittslinie, keine Trennlinien, schlichte Ziffern im Kreis', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('.hj-line, [data-journey-fill]')).toHaveCount(0);
    const markers = page.locator('.hj-marker');
    await expect(markers).toHaveCount(4);
    await expect(markers).toHaveText(['1', '2', '3', '4']);
    expect(await px(page, '.hj-marker', 'border-top-left-radius')).toBeGreaterThanOrEqual(15);
    for (let i = 0; i < 4; i++) {
      const step = page.locator(`[data-journey-step="${i}"]`);
      await expect(step).toHaveCSS('border-top-width', '0px');
    }
  });

  test('am Handy: kleines Handy neben den Chips, Etappen deutlich kürzer', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator('.hj-shot')).toHaveCount(4);
    for (const i of [0, 2, 3]) {
      const step = page.locator(`[data-journey-step="${i}"]`);
      await step.scrollIntoViewIfNeeded();
      // Vorher rund 780 px je Etappe (Handy 220 px breit unter den Chips).
      expect((await step.boundingBox())!.height).toBeLessThan(560);
      const chips = (await step.locator('.hj-chips').boundingBox())!;
      const shot = (await step.locator('.hj-shot').boundingBox())!;
      expect(shot.width).toBeLessThanOrEqual(190);
      // Nebeneinander: Handy rechts der Chips, beide auf derselben Fläche.
      expect(shot.x).toBeGreaterThanOrEqual(chips.x + chips.width - 1);
      expect(shot.y).toBeLessThan(chips.y + chips.height);
      await expect(step.locator('.hj-media')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      // Chips bleiben bequem tippbar.
      expect((await step.locator('.hj-chip').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('Lesbare Kleinschrift', () => {
  for (const vp of [{ w: 1440, h: 900 }, { w: 1280, h: 620 }, { w: 375, h: 812 }]) {
    test(`Hero-Quiz: Hinweis, Quelle und Antworten mindestens 13 px (${vp.w}x${vp.h})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto('/');
      const shown = '.hhq-item:not([hidden])';
      for (const sel of ['.hhq-hint', '.hhq-source', '.hhq-answer']) {
        expect(await px(page, `${shown} ${sel}`), sel).toBeGreaterThanOrEqual(13);
      }
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`Preishinweis direkt unter der Preisliste, 13 px und AA (Desktop, ${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      const note = page.locator('#pricing .hp-price-note');
      await expect(note).toHaveCount(1);
      await note.scrollIntoViewIfNeeded();
      await expect(note).toHaveCSS('opacity', '1');
      expect(await px(page, '#pricing .hp-price-note')).toBeGreaterThanOrEqual(13);
      const color = await note.evaluate(el => getComputedStyle(el).color);
      const bg = await page.locator('#pricing').evaluate(el => getComputedStyle(el).backgroundColor);
      expect(contrast(color, bg)).toBeGreaterThanOrEqual(4.5);
      // Im Block der letzten Gruppe, links unter den Zeilen (nicht unter der Karte).
      const group = page.locator('#pricing .hp-group').last();
      await expect(group.locator('.hp-price-note')).toHaveCount(1);
      const rows = (await group.locator('.hp-rows').boundingBox())!;
      const box = (await note.boundingBox())!;
      const card = (await group.locator('.hp-bundle').boundingBox())!;
      expect(Math.abs(box.x - rows.x)).toBeLessThan(2);
      expect(box.y - (rows.y + rows.height)).toBeGreaterThanOrEqual(0);
      expect(box.y - (rows.y + rows.height)).toBeLessThan(32);
      expect(box.x + box.width).toBeLessThanOrEqual(card.x);
    });
  }

  test('Preishinweis am Handy direkt nach der letzten Paket-Karte, vor dem Schein-Finder', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const note = page.locator('#pricing .hp-price-note');
    await note.scrollIntoViewIfNeeded();
    const box = (await note.boundingBox())!;
    const card = (await page.locator('#pricing .hp-bundle').last().boundingBox())!;
    const finder = (await page.locator('#pricing .hp-finder').boundingBox())!;
    expect(box.y - (card.y + card.height)).toBeGreaterThanOrEqual(0);
    expect(box.y - (card.y + card.height)).toBeLessThan(40);
    expect(finder.y).toBeGreaterThan(box.y + box.height);
    expect(await px(page, '#pricing .hp-price-note')).toBeGreaterThanOrEqual(13);
  });
});

test.describe('Abschluss-CTA als ein Block', () => {
  test('Desktop: Titel, Text und Button zusammen, mittig zur QR-Karte', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.locator('.hx').scrollIntoViewIfNeeded();
    await expect(page.locator('.hx-side')).toHaveCSS('opacity', '1');
    const title = (await page.locator('#hx-title').boundingBox())!;
    const lede = (await page.locator('.hx-lede').boundingBox())!;
    const copy = (await page.locator('.hx-copy').boundingBox())!;
    const qr = (await page.locator('.hx-qr').boundingBox())!;
    // Vorher rund 150 px Loch zwischen Titel und Text.
    expect(lede.y - (title.y + title.height)).toBeLessThan(48);
    expect(Math.abs(copy.y + copy.height / 2 - (qr.y + qr.height / 2))).toBeLessThan(4);
  });
  test('Handy: Titel direkt über Text und Button, kein QR', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.locator('.hx').scrollIntoViewIfNeeded();
    await expect(page.locator('.hx-side')).toBeHidden();
    const title = (await page.locator('#hx-title').boundingBox())!;
    const lede = (await page.locator('.hx-lede').boundingBox())!;
    expect(lede.y - (title.y + title.height)).toBeLessThan(48);
  });
});

// Dark-Mode-Rhythmus: Die Tiefsee-Bänder (Gründer, Abschluss) müssen sich in
// beiden Modi klar vom Seitengrund abheben. Vorher lag --h-deep im Dunkelmodus
// bei 1,04:1 zum Grund, die Startseite las sich wie eine einzige Fläche.
test.describe('Tiefsee-Bänder heben sich vom Seitengrund ab', () => {
  const lum = (c: string) => {
    const [r, g, b] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: Gründer und Abschluss vs. Grund`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      const body = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      for (const sel of ['.hf.h-deep', '.hx.h-deep']) {
        const bg = await page.locator(sel).evaluate(el => getComputedStyle(el).backgroundColor);
        const [hi, lo] = [lum(bg), lum(body)].sort((a, b) => b - a);
        expect((hi + 0.05) / (lo + 0.05), `${sel} ${bg} vs ${body}`).toBeGreaterThanOrEqual(1.2);
        // Im Dunkelmodus ist das Band der Akzent: heller als der Grund, nicht dunkler.
        if (scheme === 'dark') expect(lum(bg)).toBeGreaterThan(lum(body));
        // Kante nur im Dunkelmodus.
        const shadow = await page.locator(sel).evaluate(el => getComputedStyle(el).boxShadow);
        if (scheme === 'dark') expect(shadow).toContain('inset');
      }
    });
  }
});
