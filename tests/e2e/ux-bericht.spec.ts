import { test, expect, type Page } from '@playwright/test';

// Funde aus dem UX-Bericht vom 28.12.2026.
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

/** Zeilen einer Überschrift, so wie der Browser sie umbricht (ohne Leerzeichen). */
const lines = (page: Page) => page.locator('h1').evaluate(el => {
  const out: { y: number; t: string }[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    for (let i = 0; i < n.data.length; i++) {
      if (/[\s\u00ad]/.test(n.data[i])) continue;
      const r = document.createRange();
      r.setStart(n, i);
      r.setEnd(n, i + 1);
      const box = r.getClientRects()[0];
      if (!box?.width) continue;
      const last = out.at(-1);
      if (last && Math.abs(last.y - box.top) < box.height / 2) last.t += n.data[i];
      else out.push({ y: box.top, t: n.data[i] });
    }
  }
  return out.map(l => l.t);
});

test('Große Überschriften brechen neben dem Bild nicht im Wort, kein Strich steht allein', async ({ page }) => {
  for (const [path, word] of [['/lrc/', 'Funkbetriebszeugnis'], ['/src/', 'Kurzstreckenzeugnis'], ['/ubi/', 'Sprechfunkzeugnis'], ['/sbf-see-navigationsaufgaben/', 'Navigationsaufgaben']]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1024, 1088, 1128, 1160, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const found = await lines(page);
      expect(found.some(l => l.includes(word)), `${path} bei ${width}px: ${found.join(' / ')}`).toBe(true);
      expect(found.filter(l => /^[–-]/.test(l)), `${path} bei ${width}px`).toEqual([]);
    }
  }
});

test('Angefangener Bogen: Verwerfen und ein neuer Bogen fragen erst nach', async ({ page }) => {
  await page.goto('/sbf-binnen-pruefungsfragen/fragebogen/');
  const choose = async (n: number) => {
    await page.getByRole('radio', { name: `Amtlicher Fragebogen ${n}`, exact: true }).check();
    await page.locator('[data-pt-start]').click();
  };
  await choose(3);
  for (const i of [0, 1]) await page.locator('.pt-q').nth(i).locator('.pt-opt').first().click();
  await page.reload();
  const kept = page.locator('[data-pt-resume-text]');
  await expect(kept).toHaveText('Amtlicher Fragebogen 3: 2 von 30 beantwortet');

  await page.locator('[data-pt-resume-drop]').click();
  await expect(page.getByRole('dialog', { name: 'Angefangenen Bogen verwerfen?' })).toContainText('Deine 2 Antworten gehen dabei verloren.');
  await page.keyboard.press('Escape');
  await expect(kept).toBeVisible();

  await choose(5);
  await expect(page.getByRole('dialog', { name: 'Neuen Bogen starten?' })).toBeVisible();
  await page.locator('[data-pt-confirm-back]').click();
  await expect(page.locator('[data-pt-title]')).toHaveText('Amtlicher Fragebogen 3');
  await expect(page.locator('[data-pt-count]')).toHaveText('2 von 30 beantwortet');

  await page.reload();
  await choose(5);
  await page.locator('[data-pt-confirm-drop]').click();
  await expect(page.locator('[data-pt-title]')).toHaveText('Amtlicher Fragebogen 5');
  await expect(page.locator('[data-pt-count]')).toHaveText('0 von 30 beantwortet');
});

test('Suchfeld hält Abstand zur Themenliste', async ({ page }) => {
  for (const path of ['/sbf-binnen-pruefungsfragen/', '/en/sbf-coastal-exam-questions/']) {
    await page.goto(path);
    const field = (await page.locator('.qs .pg-search').boundingBox())!;
    const list = (await page.locator('.qs ~ .pg-rows').boundingBox())!;
    expect(list.y - field.y - field.height).toBeGreaterThanOrEqual(16);
  }
});

test('Seitenleiste: im Laptop-Fenster ist die Navigation ganz zu sehen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 780 });
  for (const [path, nav] of [['/sbf-pruefung-ablauf/', '.pg-toc'], ['/sbf-binnen-pruefungsfragen/lichter-und-sichtzeichen/', '.cq-tcard'], ['/sbf-basisfragen/', '.cq-tcard']]) {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo(0, 1800));
    const box = page.locator(`.pg-aside > ${nav}`);
    await expect.poll(async () => Math.round((await box.boundingBox())!.y)).toBe(88);
    expect(await box.evaluate(el => el.scrollHeight - el.clientHeight), path).toBeLessThanOrEqual(1);
    const { y, height } = (await box.boundingBox())!;
    expect(y + height, path).toBeLessThanOrEqual(780);
  }
});

test('Pfad und Menü widersprechen sich nicht', async ({ page }) => {
  for (const [path, trigger] of [['/sbf-kosten/', '#guides-trigger'], ['/sbf-pruefung-ablauf/', '#guides-trigger'], ['/sbf-basisfragen/', '#practice-trigger'], ['/en/sbf-costs/', '#guides-trigger']]) {
    await page.goto(path);
    await expect(page.locator(trigger)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.pg-crumbs a[href="/fuehrerscheine/"], .pg-crumbs a[href="/en/licenses/"]')).toHaveCount(0);
  }
});

test('Kontakt: Beim leeren Absenden bleibt die Beschriftung unter der Kopfzeile sichtbar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.route(/formspree\.io/, r => r.abort());
  await page.goto('/kontakt/');
  await page.locator('form[data-contact] button[type="submit"]').click();
  const header = (await page.locator('.site-header').boundingBox())!;
  await expect.poll(async () => (await page.locator('form[data-contact] label').first().boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
});

test('„z. B." bleibt zusammen, lange Wörter in Listen und Tabellen haben Trennstellen', async ({ page }) => {
  for (const path of ['/sbf-binnen/', '/sbf-see/', '/sbf-see-navigationsaufgaben/']) {
    await page.goto(path);
    // innerText: nur Sichtbares, ohne die Schema-Daten in den Skripten.
    expect(await page.locator('main').innerText(), path).not.toMatch(/z\. B\./);
  }
  expect(await page.locator('.pg-table td').evaluateAll(cells => cells.some(c => c.textContent?.includes('Verkehrs\u00adtrennungs\u00adgebiet')))).toBe(true);
  await page.goto('/sbf-see/');
  expect(await page.locator('.pg-row-title').evaluateAll(rows => rows.some(r => r.textContent?.includes('Navigations\u00adaufgabe')))).toBe(true);
});
