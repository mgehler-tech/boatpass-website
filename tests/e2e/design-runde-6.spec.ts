import { expect, test, type Locator } from '@playwright/test';

// Design-Runde 6 (28.12.2026): elf Änderungen am Aussehen, je Block eine Seite.

test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io|formspree\.io/, r => r.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const box = async (l: Locator) => (await l.boundingBox())!;
/** Verschiedene linke Kanten = Zahl der Spalten. */
const columns = (l: Locator) => l.evaluateAll(els => new Set(els.map(e => Math.round(e.getBoundingClientRect().left))).size);

test.describe('Prüfungsfragen: Schnelltest im Seitenkopf', () => {
  for (const [path, id, topics] of [
    ['/sbf-binnen-pruefungsfragen/', '#testen', '#themen'], ['/sbf-see-pruefungsfragen/', '#testen', '#themen'],
    ['/en/sbf-inland-exam-questions/', '#try', '#topics'], ['/en/sbf-coastal-exam-questions/', '#try', '#topics'],
  ] as const) {
    test(`Frage im ersten Bildschirm, Überschrift bleibt stehen: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const card = page.locator(`.pg-head ${id}`);
      const last = await box(card.locator('.cq:visible .cq-a').last());
      expect(last.y + last.height).toBeLessThanOrEqual(900);
      const title = await box(page.locator('h1'));
      await card.locator('.cq:visible .cq-pick').first().click();
      await expect(card.locator('.cq-verdict:visible')).toHaveCount(1);
      expect((await box(page.locator('h1'))).y).toBe(title.y);
      await expect(page.locator('.pg-actions .h-btn')).toHaveAttribute('href', topics);
      await expect(page.locator(topics)).toHaveCount(1);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const first = await box(card.locator('.cq:visible .cq-a').first());
      expect(first.y + first.height).toBeLessThanOrEqual(844);
      await expect(page.locator('.pg-stage-photo:visible')).toHaveCount(0);
    });
  }
});

test.describe('Kostenseite', () => {
  for (const path of ['/sbf-kosten/', '/en/sbf-costs/']) {
    test(`Rechner: Preis neben der Auswahl, am Handy Scheine zu zweit: ${path}`, async ({ page }) => {
      for (const width of [1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const [input, output] = [await box(page.locator('.cc-in')), await box(page.locator('.cc-out'))];
        expect(output.x).toBeGreaterThanOrEqual(input.x + input.width - 1);
        expect(output.y).toBeCloseTo(input.y, 0);
        const container = await page.locator('.pg-layout').evaluate(e => e.getBoundingClientRect().right);
        expect(Math.abs(output.x + output.width - container)).toBeLessThanOrEqual(2);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await columns(page.locator('.cc-opt:has([name="cc-plan"])'))).toBe(2);
      expect(await columns(page.locator('.cc-opt:has([name="cc-way"])'))).toBe(1);
    });

    test(`Grafik einmal sichtbar, Umschalter unabhängig: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const shown = page.locator('.cb').filter({ visible: true });
      await expect(shown).toHaveCount(1);
      await expect(page.locator('.pg-head .cb')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.cb input:checked')).toHaveCount(2);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(shown).toHaveCount(1);
      await expect(page.locator('.pg-main .cb')).toBeVisible();
    });

    test(`Tabellen am Handy: Betrag rechts, bei 320 px darunter: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const row = page.locator('.pg-table--sum tbody tr').first();
      const [name, sum] = [row.locator('th'), row.locator('td.is-main')];
      expect((await box(sum)).x).toBeGreaterThan((await box(name)).x + (await box(name)).width - 1);
      expect(Math.abs((await box(sum)).y - (await box(name)).y)).toBeLessThanOrEqual(4);
      await page.setViewportSize({ width: 320, height: 640 });
      expect((await box(sum)).y).toBeGreaterThanOrEqual((await box(name)).y + (await box(name)).height - 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  }
});

test.describe('Fragebogen: Ergebnis', () => {
  for (const [path, line] of [
    ['/sbf-binnen-pruefungsfragen/fragebogen/', 'Basisfragen: 0 von 7 richtig (nötig: 5)'],
    ['/en/sbf-coastal-exam-questions/practice-test/', 'Basic questions: 0 of 7 correct (needed: 5)'],
  ] as const) {
    test(`Kästchen je Frage, nächster Schritt vor den Einzelheiten: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      await page.locator('[data-pt-setup] input[value="1"]').check();
      await page.locator('[data-pt-start]').click();
      await page.locator('[data-pt-questions] .pt-opt').first().waitFor();
      await page.locator('[data-pt-bar-submit]').click();
      await page.locator('[data-pt-dialog-submit]').click();
      const result = page.locator('[data-pt-result]');
      await expect(result).toContainText(line);
      await expect(result.locator('.pt-mark svg')).toBeVisible();
      await expect(result.locator('.pt-boxes i')).toHaveCount(30);
      await expect(result.locator('.pt-boxes .is-missing')).toHaveCount(23);
      expect((await box(result.locator('.pt-result-actions'))).y).toBeLessThan((await box(result.locator('[data-pt-result-map]'))).y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    });
  }
});

test.describe('App-Seite', () => {
  for (const path of ['/app/?stay', '/en/app/?stay']) {
    test(`QR-Code neben dem App-Bild: ${path}`, async ({ page }) => {
      const phone = page.locator('.ac-stage .pg-phone'), code = page.locator('.ac-stage .ac-qr');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      await expect(phone).toBeInViewport({ ratio: 1 });
      await expect(code).toBeInViewport({ ratio: 1 });
      expect((await box(code)).x).toBeGreaterThan((await box(phone)).x + (await box(phone)).width);
      await page.setViewportSize({ width: 1024, height: 768 });
      await expect(phone).toBeHidden();
      await expect(code).toBeVisible();
      // Darunter wie bisher: eine Karte über die ganze Breite, ohne Foto.
      await page.setViewportSize({ width: 820, height: 1180 });
      await expect(phone).toBeHidden();
      expect((await box(code)).width).toBeCloseTo((await box(page.locator('.ac-main'))).width, 0);
    });
  }
});

test.describe('Schein-Seiten', () => {
  for (const path of ['/sbf-binnen/', '/sbf-see/', '/en/sbf-inland/', '/en/sbf-coastal/']) {
    test(`Themen zweispaltig, Üben als Knöpfe, am Handy eine Liste: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path);
      expect(await columns(page.locator('.lt-rows > a'))).toBe(2);
      await expect(page.locator('.lt-links .h-btn')).toHaveCount(1);
      await expect(page.locator('.lt-links .h-btn2')).toHaveCount(1);
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await columns(page.locator('.lt-rows > a'))).toBe(1);
      expect(await columns(page.locator('.bsf-list a'))).toBe(2);
      const cards = page.locator('.pg-cards--3').first().locator('> .pg-card');
      const [one, two] = [await box(cards.nth(0)), await box(cards.nth(1))];
      expect(two.y - one.y - one.height).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    });
  }
});

test.describe('Startseite', () => {
  for (const path of ['/', '/en/']) {
    test(`Leiste mit fünf Scheinen und denselben Zahlen wie oben: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path);
      const items = page.locator('.hh-catalog:not(.hh-catalog-finder)');
      const facts = await page.locator('.hh-fact strong').allTextContents();
      expect(facts).toHaveLength(5);
      expect((await items.locator('.hh-catalog-n').allTextContents()).map(t => t.split(' ')[0])).toEqual(facts);
      expect(await columns(items)).toBe(5);
      await expect(page.locator('.hh-catalog-finder')).toBeHidden();
      await page.setViewportSize({ width: 320, height: 640 });
      expect(await columns(page.locator('.hh-catalog'))).toBe(2);
      await expect(page.locator('.hh-catalog-finder')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  }

  test('Rezensionen heben sich im Dunkelmodus vom Grund ab', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/');
    const card = page.locator('.hr-fig').first();
    const colour = (l: Locator) => l.evaluate(e => getComputedStyle(e).backgroundColor);
    expect(await colour(card)).not.toBe(await colour(page.locator('body')));
    expect(await card.evaluate(e => getComputedStyle(e).boxShadow)).toContain('inset');
  });
});

test('Fahrschulen: Hinweis füllt die linke Spalte, am Handy steht er am Ende', async ({ page }) => {
  for (const path of ['/bootsfahrschulen/', '/en/boat-schools/']) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    const [coast, rivers, more] = [page.locator('.cl > div').nth(0), page.locator('.cl > div').nth(1), page.locator('.cl-more')];
    expect((await box(more)).x).toBeCloseTo((await box(coast)).x, 0);
    expect((await box(more)).y).toBeGreaterThan((await box(coast)).y + (await box(coast)).height);
    expect((await box(more)).y).toBeLessThan((await box(rivers)).y + (await box(rivers)).height);
    await page.setViewportSize({ width: 390, height: 844 });
    expect((await box(more)).y).toBeGreaterThan((await box(rivers)).y + (await box(rivers)).height);
  }
});

test.describe('Fragebogen bei großer Browser-Schrift', () => {
  for (const [path, width] of [
    ['/sbf-binnen-pruefungsfragen/fragebogen/', 320], ['/sbf-see-pruefungsfragen/fragebogen/', 390],
    ['/en/sbf-inland-exam-questions/practice-test/', 390], ['/en/sbf-coastal-exam-questions/practice-test/', 320],
  ] as const) {
    test(`kein seitliches Wischen im Bogen und im Ergebnis: ${path} (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 13 } });
      await page.goto(path);
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
      await page.locator('[data-pt-setup] input[value="1"]').check();
      await page.locator('[data-pt-start]').click();
      await page.locator('[data-pt-questions] .pt-opt').first().waitFor();
      expect(await wide()).toBe(width);
      // Eine Frage richtig, damit auch „Nur falsche zeigen“ dasteht.
      await page.locator('[data-pt-questions] fieldset').first().locator('input[value="0"]').check();
      await page.locator('[data-pt-bar-submit]').click();
      await page.locator('[data-pt-dialog-submit]').click();
      await expect(page.locator('[data-pt-only-wrong]')).toBeVisible();
      expect(await wide()).toBe(width);
    });
  }
});
