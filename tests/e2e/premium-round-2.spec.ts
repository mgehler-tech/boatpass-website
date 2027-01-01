import { test, expect } from '@playwright/test';

/**
 * Premium-Politur, Runde 2a (Spec docs/superpowers/specs/2026-10-18-premium-round-2-design.md,
 * Abschnitte 5.1 und 5.2): Lernweg, Preisliste als Tabelle
 * mit verlinkten Zeilen und dem Paket als letzter Zeile.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

test.describe('Lernweg als Bühnen', () => {
  // Vier Bühnen mit eigenem, ganzem Handy, dazwischen die Navigation über die volle
  // Breite. Text, Handy und Ausschnitt dürfen sich in keiner Breite überdecken.
  for (const [path, w, h] of [['/', 1440, 900], ['/', 1280, 620], ['/', 1200, 800], ['/en/', 1200, 800], ['/en/', 1024, 768]] as const) {
    test(`zwei Bühnen je Zeile, Handys auf einer Linie, kein Text unter dem Handy (${path} ${w}x${h})`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('.hj-stage:visible')).toHaveCount(5);
      await expect(page.locator('.hj-desc:visible')).toHaveCount(5);
      const box = (sel: string) => page.locator(sel).evaluateAll(els => els.map(e => e.getBoundingClientRect()).map(r => ({ top: r.top, bottom: r.bottom, left: r.left, right: r.right })));
      const phones = await box('.hj-shot'); // answer, ready, exam, knot
      expect(phones).toHaveLength(4);
      for (const [a, b] of [[0, 1], [2, 3]]) {
        expect(Math.abs(phones[a].top - phones[b].top)).toBeLessThanOrEqual(1);
        expect(phones[b].left).toBeGreaterThan(phones[a].right);
      }
      const [nav] = await box('.hj-nav');
      expect(nav.top).toBeGreaterThan(phones[0].bottom);
      expect(nav.bottom).toBeLessThan(phones[2].top);
      const hits = await page.locator('.hj-step').evaluateAll(steps => steps.flatMap(step => {
        const range = document.createRange();
        return [...step.querySelectorAll('.hj-title, .hj-desc, .hj-link')].flatMap(text => {
          range.selectNodeContents(text);
          return [...range.getClientRects()].flatMap(a => [...step.querySelectorAll('.hj-shot, .hj-cut')].filter(el => {
            const b = el.getBoundingClientRect();
            return Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
          }).map(el => `${text.className} unter ${el.className}`));
        });
      }));
      expect(hits).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  // Wunsch Marius, 01.01.2027: heller Lernplan auf heller Seite, dunkler im Dunkelmodus.
  test('der Lernplan passt zum Seitenmodus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    for (const dark of [false, true]) {
      await page.evaluate(d => document.documentElement.classList.toggle('dark', d), dark);
      const images = page.locator('.hj-ready img:visible');
      await expect(images).toHaveCount(2);
      for (const img of await images.all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
        expect(/-dark\./.test(await img.evaluate((i: HTMLImageElement) => i.currentSrc))).toBe(dark);
      }
    }
  });

  test.describe('ohne JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    test('alle Bühnen stehen mit Text und Bild da', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.hj-desc:visible')).toHaveCount(5);
      await expect(page.locator('.hj-shot img:visible')).toHaveCount(4);
    });
  });

  // Am Handy ein Karussell mit Punkten, die Navigation steht darunter.
  test('Punkte wechseln die Karte (Handy), auch auf Englisch', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    const dots = page.locator('.hj-dots button');
    await expect(dots).toHaveCount(4);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await dots.nth(2).scrollIntoViewIfNeeded();
    await dots.nth(2).click();
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.hj-dots button[aria-current]')).toHaveCount(1);
    await expect(page.locator('.hj-exam')).toBeInViewport({ ratio: 0.3 });
    await expect(page.locator('.hj-exam .hj-shot img')).toHaveJSProperty('complete', true);
  });
});

test.describe('Preisliste: Paket als letzte Zeile', () => {
  test('SBF auf der Startseite: hinterlegte Zeile am Ende, zwei Store-Links, Katalog kommt mit', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const bundles = page.locator('#pricing a.hp-row--bundle');
    await expect(bundles).toHaveCount(1);
    await expect(page.locator('#pricing .hp-rows > li').last().locator('a.hp-row--bundle')).toHaveCount(1);
    await expect(bundles.nth(0)).toContainText('Binnen + See');
    await expect(bundles.nth(0).locator('s.hp-strike .h-num, s.hp-strike span:not(.sr-only)')).toHaveCount(2); // Streichpreis je Store im DOM
    await expect(bundles.nth(0)).toHaveAttribute('data-cta-position', 'pricing-bundle');
    await expect(bundles.nth(0).locator('.hp-buy')).toHaveText('Paket holen');
    expect(await bundles.nth(0).evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
    // Geräteweiche (Desktop-UA): beide Store-Links führen auf /app/, das Paket mit Auswahl.
    await expect(page.locator('#pricing a[href^="/app/"]')).toHaveCount(2);
    await expect(bundles.nth(0)).toHaveAttribute('href', '/app/?paket=sbf');
  });
  for (const [home, radio, app] of [['/', '/funkschein-app/#preise', '/app/'], ['/en/', '/en/radio-certificate-app/#prices', '/en/app/']]) {
    test(`Funk-Preise stehen auf der Seite der Funkschein-Apps (${home})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(home);
      await page.locator('#pricing a.hp-radio').click();
      await expect(page).toHaveURL(new RegExp(`${radio}$`));
      const rows = page.locator('.hp-group a.hp-row');
      await expect(rows).toHaveCount(4);
      await expect(rows.first()).toBeInViewport();
      await expect(rows.last()).toHaveAttribute('href', `${app}?paket=funk`);
      await expect(page.locator('.hp-price-note')).toBeVisible();
    });
  }
  test('iOS zeigt Streichpreis und Ersparnis genau einmal', async ({ browser }) => {
    const ios = await browser.newContext({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      viewport: { width: 390, height: 844 },
    });
    const p2 = await ios.newPage();
    await p2.route(/plausible\.io/, r => r.abort());
    await p2.goto('/');
    await expect(p2.locator('html')).toHaveAttribute('data-platform', 'ios');
    const bundle = p2.locator('#pricing a.hp-row--bundle').first();
    await expect(bundle.locator('.hp-save span:visible')).toHaveCount(1);
    await expect(bundle.locator('.hp-strike span:not(.sr-only):visible')).toHaveCount(1);
    await ios.close();
  });
  test('EN parity', async ({ page }) => {
    await page.goto('/en/');
    const bundles = page.locator('#pricing a.hp-row--bundle');
    await expect(bundles).toHaveCount(1);
    await expect(bundles.locator('.hp-buy')).toHaveText('Get the bundle');
    await expect(bundles).toHaveAttribute('href', '/en/app/?paket=sbf');
  });
  // /app/ zeigt das gewählte Paket, statt die Auswahl zu verlieren (H8).
  for (const [path, key, name] of [['/app/', 'sbf', 'Binnen + See'], ['/app/', 'funk', 'Funk'], ['/en/app/', 'sbf', 'Inland + Coastal']] as const) {
    test(`${path}?paket=${key} nennt das Paket`, async ({ page }) => {
      await page.goto(`${path}?paket=${key}&stay`);
      await expect(page.locator(`[data-ac="${key}"]:visible`).first()).toBeVisible();
      await expect(page.locator(`main [data-ac="${key}"]:visible`).first()).toContainText(name);
    });
  }
});

test.describe('Preisliste: Zeilen als Links', () => {
  test('bündige Spalten, Zeile führt zur Detailseite', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const rows = page.locator('#pricing .hp-group').first().locator('a.hp-row');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toHaveAttribute('href', '/sbf-binnen/');
    await expect(rows.nth(0)).toHaveAccessibleName(/SBF Binnen.*300.*Details/s);
    await expect(page.locator('#pricing a.hp-row a, #pricing a.hp-row button')).toHaveCount(0);
    const all = page.locator('#pricing a.hp-row');
    await expect(all).toHaveCount(3);
    const edges = async (cell: string, side: 'left' | 'right') =>
      all.locator(cell).evaluateAll((els, s) => els.map(e => e.getBoundingClientRect()[s as 'left']), side);
    for (const [cell, side] of [['.hp-cell--q', 'left'], ['.hp-price', 'right']] as const) {
      const xs = await edges(cell, side);
      expect(xs).toHaveLength(3);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(1);
    }
  });
  // Die Namensspalte darf nirgends kollabieren.
  for (const w of [1024, 1100, 1280, 1440]) {
    test(`Name und Zahlen überlappen nie (${w}px)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 768 });
      await page.goto('/');
      const boxes = await page.locator('#pricing a.hp-row').evaluateAll(els => els.map(a => {
        const r = (s: string) => a.querySelector(s)!.getBoundingClientRect();
        const name = a.querySelector('.hp-name') as HTMLElement;
        return { name: r('.hp-name'), q: r('.hp-cell--q'), overflow: name.scrollWidth - name.clientWidth };
      }));
      expect(boxes).toHaveLength(3);
      for (const b of boxes) {
        expect(b.overflow).toBeLessThanOrEqual(1);
        expect(b.name.right).toBeLessThanOrEqual(b.q.left + 1);
        expect(b.name.width).toBeGreaterThanOrEqual(200);
      }
    });
  }
  test('360px: kein Überlauf, Preise bündig rechts, Paket-Zeile mit Button', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const rows = page.locator('#pricing a.hp-row:not(.hp-row--bundle)');
    const rights = await rows.locator('.hp-price').evaluateAll(els => els.map(e => e.getBoundingClientRect().right));
    expect(Math.max(...rights) - Math.min(...rights)).toBeLessThanOrEqual(1);
    for (const h of await rows.evaluateAll(els => els.map(e => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
    await expect(page.locator('#pricing a.hp-row--bundle').first().locator('.hp-buy')).toBeVisible();
  });
});
