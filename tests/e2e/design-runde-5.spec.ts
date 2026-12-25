import { test, expect, type Page } from '@playwright/test';

/**
 * Design-Runde 5 (24./25.12.2026): große Schrift aus den Browser-Einstellungen
 * und die angenommenen Vorschläge. Die Schriftgröße kommt wie beim Nutzer über
 * den Browser (nicht per CSS), damit auch die em-Umbrüche greifen.
 */

test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

async function browserFont(page: Page, px: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: px, fixed: 13 } });
}

/** Ragt der Text des ersten Treffers aus dem Fenster oder aus seinem Rahmen? */
const cutBy = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    let right = document.documentElement.clientWidth;
    for (let box: Element | null = el; box && box !== document.documentElement; box = box.parentElement) {
      if (['hidden', 'clip'].includes(getComputedStyle(box).overflowX)) right = Math.min(right, box.getBoundingClientRect().right);
    }
    return Math.max(0, ...[...range.getClientRects()].map(r => Math.round(r.right - right)));
  });

test.describe('Kopfzeile bei großer Schrift', () => {
  for (const [width, font] of [[1024, 20], [1280, 24], [1440, 32]] as const) {
    test(`${width} px mit ${font} px Schrift: alles bleibt im Bild`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await browserFont(page, font);
      await page.goto('/en/about/');
      for (const sel of ['.site-header .site-cta', '.site-header .site-actions']) {
        const box = (await page.locator(sel).first().boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      await expect(page.locator('#mobile-menu-btn')).toBeVisible();
    });
  }

  test('Standardschrift: ab 1024 px weiter das volle Menü', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/ueber-uns/');
    await expect(page.locator('.site-nav')).toBeVisible();
    await expect(page.locator('#mobile-menu-btn')).toBeHidden();
  });
});

test.describe('Lange Wörter bei großer Schrift am Handy', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const [path, selector] of [
    ['/', '.hh-accent'],
    ['/faq/', '.pg-faq-a a[href*="sportbootfuehrerschein"]'],
    ['/bootsfahrschulen/muenchen/', '.pg-faq-a'],
    ['/blog/boot-einwintern-checkliste-winterlager/', '.ckl-item span:has-text("Winterpause")'],
  ] as const) {
    test(`nichts abgeschnitten: ${path} ${selector}`, async ({ page }) => {
      await browserFont(page, 32);
      await page.goto(path);
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
      expect(await cutBy(page, selector)).toBeLessThanOrEqual(2);
    });
  }
});

test.describe('Spalten bei großer Schrift am Desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Preisliste: Kaufknopf liegt nicht über dem Preis', async ({ page }) => {
    await browserFont(page, 32);
    await page.goto('/en/');
    const row = page.locator('.hp-row--bundle').first();
    const price = (await row.locator('.hp-price').boundingBox())!;
    const buy = (await row.locator('.hp-buy').boundingBox())!;
    const apart = buy.x >= price.x + price.width || buy.y >= price.y + price.height || buy.x + buy.width <= price.x;
    expect(apart).toBe(true);
  });

  test('App-Vergleich: Bewertungsspalten überlappen nicht', async ({ page }) => {
    await browserFont(page, 32);
    await page.goto('/sbf-app/');
    const [label, stars] = await page.locator('.cmp-store').first().evaluate(el =>
      [...el.children].slice(0, 2).map(c => {
        const r = document.createRange();
        r.selectNodeContents(c);
        const b = r.getBoundingClientRect();
        return { left: b.left, right: b.right };
      }));
    expect(label.right).toBeLessThanOrEqual(stars.left);
  });
});

test.describe('Fragebogen: falsche wiederholen', () => {
  /** Alle Fragen beantworten; jede `every`-te falsch. */
  async function answer(page: Page, every: number) {
    const names = await page.locator('[data-pt-questions] input[type="radio"]').evaluateAll(
      els => [...new Set(els.map(e => (e as HTMLInputElement).name))]);
    for (const [i, name] of names.entries()) {
      await page.locator(`label.pt-opt:has(input[name="${name}"][value="${i % every === 0 ? '1' : '0'}"])`).click();
    }
    await page.locator('.pt-submit').click();
    return names.length;
  }

  for (const [path, redo, score, title] of [
    ['/sbf-binnen-pruefungsfragen/fragebogen/', '10 falsche wiederholen', '8 von 10 richtig', 'Falsche wiederholen'],
    ['/en/sbf-inland-exam-questions/practice-test/', 'Repeat 10 wrong ones', '8 of 10 correct', 'Wrong answers again'],
  ] as const) {
    test(path, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.locator('[data-pt-setup] input[value="1"]').check();
      await page.locator('[data-pt-start]').click();
      await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
      expect(await answer(page, 3)).toBe(30);
      await expect(page.locator('[data-pt-redo]')).toHaveText(redo);
      await expect(page.locator('[data-pt-first-wrong]')).toHaveCount(0);
      await page.locator('[data-pt-redo]').click();
      // Nur die falschen, ohne Uhr und ohne Bestanden-Wertung.
      await expect(page.locator('fieldset.pt-q')).toHaveCount(10);
      await expect(page.locator('[data-pt-title]')).toHaveText(title);
      await expect(page.locator('[data-pt-time]')).toHaveText('');
      await answer(page, 5);
      await expect(page.locator('[data-pt-verdict]')).toHaveText(score);
      await expect(page.locator('[data-pt-result]')).not.toHaveAttribute('data-pass', /.*/);
      await expect(page.locator('[data-pt-repeat]')).toBeHidden();
    });
  }
});

test.describe('Angenommene Vorschläge', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of ['/tools/welcher-bootsfuehrerschein/', '/en/tools/which-boating-license/']) {
    test(`Finder: alle vier Antworten im ersten Bildschirm ${path}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const options = page.locator('.cfg-opt:visible');
      await expect(options).toHaveCount(4);
      const last = (await options.last().boundingBox())!;
      expect(last.y + last.height).toBeLessThanOrEqual(844);
    });
  }

  for (const [path, title] of [['/bootsfahrschulen/', 'Deine Stadt ist nicht dabei?'], ['/en/boat-schools/', 'Your city is not listed?']] as const) {
    test(`Stadt fehlt: Suche auf Google Maps ${path}`, async ({ page }) => {
      await page.goto(path);
      const box = page.locator('.cl-more');
      await expect(box).toContainText(title);
      await expect(box.locator('a')).toHaveAttribute('href', 'https://www.google.com/maps/search/Bootsfahrschule');
      await expect(box.locator('a')).toHaveAttribute('rel', /noopener/);
    });
  }

  test('keine App-Liste mehr auf Fragen- und Stadtseiten', async ({ page }) => {
    for (const path of ['/sbf-binnen-pruefungsfragen/', '/sbf-see-pruefungsfragen/', '/en/sbf-inland-exam-questions/', '/en/sbf-coastal-exam-questions/']) {
      await page.goto(path);
      await expect(page.locator('main h2', { hasText: /effektiv üben|effectively/ })).toHaveCount(0);
    }
    for (const path of ['/bootsfahrschulen/hamburg/', '/en/boat-schools/hamburg/']) {
      await page.goto(path);
      await expect(page.locator('.pg-rows .pg-row')).toHaveCount(0);
      await expect(page.locator('.pg-city-cta')).toHaveCount(1);
    }
  });
});
