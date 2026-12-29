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
  for (const vp of [{ w: 1440, h: 900, max: 2100 }, { w: 1280, h: 620, max: 1750 }]) {
    test(`unter ${vp.max}px bei ${vp.w}x${vp.h}, kein Kicker, alle Etappen werden aktiv`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto('/');
      await expect(page.locator('.hj-kicker')).toHaveCount(0);
      await expect(page.locator('.hj-marker')).toHaveCount(4);
      expect((await page.locator('[data-journey]').boundingBox())!.height).toBeLessThan(vp.max);
      for (let i = 0; i < 4; i++) {
        const step = page.locator(`[data-journey-step="${i}"]`);
        await step.evaluate(el => el.scrollIntoView({ block: 'center' }));
        await expect(step).toHaveClass(/is-active/);
      }
    });
  }
  // Die letzte Etappe ist kurz: Endet die Bühne mit dem Raster, schiebt dessen
  // Ende das Handy schon nach oben, bevor Etappe 04 überhaupt aktiv ist.
  for (const vp of [{ w: 1440, h: 900 }, { w: 1280, h: 620 }]) {
    test(`Handy bleibt in der letzten Etappe mittig (${vp.w}x${vp.h})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      const step = page.locator('[data-journey-step="3"]');
      // Etappe 04 in Leseposition: Oberkante auf 35 % der Fensterhöhe (Leselinie 37 %).
      await step.evaluate(el => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35));
      await expect(step).toHaveClass(/is-active/);
      const box = (await page.locator('.hj-phone').boundingBox())!;
      const middle = 64 + (vp.h - 64) / 2;
      expect(Math.abs(box.y + box.height / 2 - middle)).toBeLessThan(2);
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
    await step.evaluate(el => el.scrollIntoView({ block: 'center' }));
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
      await page.locator('[data-journey-step="2"]').evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 280, behavior: 'instant' }));
      await only('2-0', '3', name2);
      // Kein Selbstlauf: Früher blätterte das Handy nach 2,2 s von allein weiter.
      await page.waitForTimeout(3000);
      await only('2-0', '3', name2);
      // Der Chip einer anderen Etappe schaltet um; weiterscrollen gibt an den Text zurück.
      const other = page.locator('[data-journey-chip="3-1"]');
      const otherName = (await other.textContent())!.trim();
      await other.click();
      await only('3-1', '4', otherName);
      await page.evaluate(() => window.scrollBy({ top: 125, behavior: 'instant' }));
      await only('2-0', '3', name2);
    });
  }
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
