import { test, expect } from '@playwright/test';

/**
 * Premium-Politur, Runde 2a (Spec docs/superpowers/specs/2026-10-18-premium-round-2-design.md,
 * Abschnitte 5.1 und 5.2): Lernweg kompakt, Preisliste als Tabelle
 * mit verlinkten Zeilen und dem Paket als letzter Zeile.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

test.describe('Lernweg kompakt', () => {
  // Am Desktop eine Aufklappliste: immer genau eine Etappe offen, das Handy zeigt
  // genau sie. Vorher standen zwei Etappen ausgeklappt neben einem Handy.
  for (const vp of [{ w: 1440, h: 900 }, { w: 1280, h: 620 }, { w: 1024, h: 768 }]) {
    test(`Liste und Handy passen zusammen in ein Fenster, nichts springt (${vp.w}x${vp.h})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(page.locator('.hj-kicker')).toHaveCount(0);
      await expect(page.locator('.hj-marker')).toHaveCount(4);
      const visible = vp.h - 64;
      expect((await page.locator('.hj-backdrop').boundingBox())!.height).toBeLessThanOrEqual(visible);
      const heights: number[] = [];
      for (let i = 0; i < 4; i++) {
        await page.locator(`[data-journey-toggle="${i}"]`).click();
        await expect(page.locator('.hj-panel:visible')).toHaveCount(1);
        const list = (await page.locator('.hj-steps').boundingBox())!.height;
        expect(list).toBeLessThanOrEqual(visible);
        heights.push(list);
      }
      // Höchstens eine Zeile Chips Unterschied.
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(40);
    });
  }
  test('Kicker auch am Handy weg, Screenshot je Etappe bleibt', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator('.hj-kicker')).toHaveCount(0);
    await expect(page.locator('.hj-shot')).toHaveCount(4);
  });

  // Die Chips sind Schalter: je Etappe zwei bis drei Screens (elf insgesamt).
  test('Chips schalten den Screen auf der Bühne (Desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-journey-chip]')).toHaveCount(11);
    await expect(page.locator('[data-journey-screen]')).toHaveCount(11);
    const step = page.locator('[data-journey-step="3"]');
    await page.getByRole('button', { name: 'Prüfung bestehen' }).click();
    await expect(step).toHaveClass(/is-active/);
    await expect(page.locator('.hj-screen.is-active')).toHaveAttribute('data-journey-screen', '3-0');
    const chip = page.getByRole('button', { name: 'Ergebnis nach Bereichen' });
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Amtliche Bögen' })).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.hj-screen.is-active')).toHaveCount(1);
    await expect(page.locator('.hj-screen.is-active')).toHaveAttribute('data-journey-screen', '3-2');
  });
  // Blau ist nur, was das Handy zeigt: eine Nummer, ein Chip, derselbe Name am Gerät.
  for (const [path, name0, name2] of [['/', 'Plan für heute', 'Logbuch je Thema'], ['/en/', 'Plan for today', 'Logbook per topic']]) {
    test(`genau eine Etappe und ein Chip aktiv, das Handy nennt den Screen (${path})`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const now = page.locator('.hj-now');
      const pressed = page.locator('[data-journey-chip][aria-pressed="true"]');
      const only = async (id: string, num: string, name: string) => {
        await expect(page.locator('.hj-step.is-active')).toHaveAttribute('data-journey-step', id[0]);
        await expect(pressed).toHaveCount(1);
        await expect(pressed).toHaveAttribute('data-journey-chip', id);
        await expect(pressed).toHaveText(name);
        await expect(now.locator('[data-journey-now-num]')).toHaveText(num);
        await expect(now.locator('[data-journey-now-name]')).toHaveText(name);
        await expect(page.locator('.hj-screen.is-active')).toHaveAttribute('data-journey-screen', id);
      };
      await only('0-0', '1', name0);
      // Per Tastatur: Der Titel ist ein Schalter, zugeklappte Chips sind nicht im Weg.
      await page.locator('[data-journey-toggle="1"]').focus();
      await page.keyboard.press('Tab');
      const third = page.locator('[data-journey-toggle="2"]');
      await expect(third).toBeFocused();
      await expect(third).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Enter');
      await expect(third).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('[data-journey-toggle][aria-expanded="true"]')).toHaveCount(1);
      await only('2-0', '3', name2);
      // Weder Zeit noch Scrollen schalten um.
      await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
      await page.waitForTimeout(2500);
      await only('2-0', '3', name2);
    });
  }
  test('Fenster über 1024 px gezogen: Schalter nur in der Liste, Wischreihe bleibt offen', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-journey-toggle]')).toHaveCount(0);
    await expect(page.locator('.hj-desc:visible')).toHaveCount(4);
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('[data-journey-toggle]')).toHaveCount(4);
    await page.locator('[data-journey-toggle="3"]').click();
    await expect(page.locator('.hj-desc:visible')).toHaveCount(1);
    await page.setViewportSize({ width: 900, height: 800 });
    await expect(page.locator('[data-journey-toggle]')).toHaveCount(0);
    await expect(page.locator('.hj-title')).toHaveText(['Jeden Tag starten', 'Fragen verstehen', 'Fortschritt sehen', 'Prüfung bestehen']);
    await expect(page.locator('.hj-desc:visible')).toHaveCount(4);
  });
  test.describe('ohne JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    test('alle Etappen stehen offen da', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.hj-desc:visible')).toHaveCount(4);
    });
  });
  // Am Handy ein Karussell: ein Screen je Etappe, darunter die Chips als Wischzeile (H4; Audit 2, R5).
  test('Punkte wechseln die Etappe (Handy), auch auf Englisch', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await expect(page.locator('.hj-chips:visible')).toHaveCount(4);
    const dots = page.locator('.hj-dots button');
    await expect(dots).toHaveCount(4);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await dots.nth(2).scrollIntoViewIfNeeded();
    await dots.nth(2).click();
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.hj-dots button[aria-current]')).toHaveCount(1);
    await expect(page.locator('[data-journey-step="2"]')).toBeInViewport({ ratio: 0.3 });
    const active = page.locator('[data-journey-step="2"] .hj-inline.is-mobile');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveJSProperty('complete', true);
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
