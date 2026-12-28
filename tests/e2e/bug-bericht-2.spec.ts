import { test, expect } from '@playwright/test';

// Funde aus dem zweiten Bug-Bericht vom 28.12.2026.
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

test('Kopfzeile: Der Menüknopf bleibt auch bei stark vergrößerter Schrift im Bild', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const path of ['/sbf-binnen/', '/en/faq/']) {
    await page.goto(path);
    await expect(page.locator('.site-cta'), path).toBeVisible();
    // Safari vergrößert die fertige Schriftgröße, auch px und vw.
    await page.addStyleTag({ content: '.site-header .logo-link { font-size: 40px !important } .site-header .h-seg-opt, .site-header .site-cta { font-size: 27px !important }' });
    await expect(page.locator('.site-cta'), path).toBeHidden();
    const box = (await page.locator('#mobile-menu-btn').boundingBox())!;
    expect(box.x + box.width, path).toBeLessThanOrEqual(390);
    await page.locator('#mobile-menu-btn').click();
    await expect(page.locator('#mobile-menu .mobile-cta-btn'), path).toBeVisible();
  }
});

test('Kopfzeile: Bei normaler Schrift bleibt „App laden“ stehen', async ({ page }) => {
  await page.goto('/sbf-binnen/');
  for (const width of [320, 375, 430, 768, 1023, 1024, 1160, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await expect(page.locator('.site-cta'), `${width}px`).toBeVisible();
  }
});

test('App-Leiste: Der Knopf verdeckt den Text auch bei 200 % Schrift nicht', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html { font-size: 200% !important }' });
    await page.evaluate(() => scrollTo({ top: 2600, behavior: 'instant' }));
    await expect(page.locator('.hb'), path).toHaveClass(/is-on/);
    const hidden = await page.locator('.hb').evaluate(bar => {
      const btn = bar.querySelector('.h-btn')!.getBoundingClientRect();
      const range = document.createRange();
      return [...bar.querySelectorAll('p *')].flatMap(e => { range.selectNodeContents(e); return [...range.getClientRects()]; })
        .filter(r => r.right > btn.left && r.left < btn.right && r.bottom > btn.top && r.top < btn.bottom).length;
    });
    expect(hidden, path).toBe(0);
  }
});

test('FAQ: eine Navigationsaufgabe mit 9 Fragen, nicht 9 Aufgaben', async ({ page }) => {
  for (const [path, right, wrong] of [
    ['/faq/', 'in der Navigationsaufgabe mindestens 7 von 9 Fragen', '9 Navigationsaufgaben'],
    ['/en/faq/', '7 of the 9 questions in the navigation task', '9 navigation tasks'],
  ]) {
    const html = await (await page.request.get(path)).text();
    expect(html, path).toContain(right);
    expect(html, path).not.toContain(wrong);
  }
});

test('Englische Bootsfahrschul-Seiten nutzen englische Namen', async ({ page }) => {
  for (const [slug, city, state] of [['muenchen', 'Munich', 'Bavaria'], ['koeln', 'Cologne', 'North Rhine-Westphalia'], ['hannover', 'Hanover', 'Lower Saxony'], ['dresden', 'Dresden', 'Saxony']]) {
    await page.goto(`/en/boat-schools/${slug}/`);
    await expect(page.locator('h1')).toContainText(city);
    await expect(page.locator('.pg-crumbs')).toContainText(state);
    await expect(page).toHaveTitle(new RegExp(city));
  }
  await page.goto('/bootsfahrschulen/muenchen/');
  await expect(page.locator('h1')).toContainText('München');
  await expect(page.locator('.pg-crumbs')).toContainText('Bayern');
});

test('Fragebogen: Kommt das Skript nicht an, sagt die Seite es', async ({ page }) => {
  const script = /PracticeTest.*\.js/;
  await page.route(script, r => r.fulfill({ status: 404, body: '' }));
  await page.goto('/sbf-binnen-pruefungsfragen/fragebogen/');
  await expect(page.locator('[data-pt-start]')).toBeDisabled();
  await expect(page.locator('[data-pt-broken]')).toBeVisible();
  await page.unroute(script);
  await page.getByRole('link', { name: 'Seite neu laden' }).click();
  await expect(page.locator('[data-pt-start]')).toBeEnabled();
  await expect(page.locator('[data-pt-broken]')).toBeHidden();
});

test('Drucken: Startseite ohne Lücken, FAQ mit allen Antworten', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/h-ready/);
  expect(await page.locator('.home [data-reveal]').evaluateAll(els => els.filter(e => getComputedStyle(e).opacity !== '1').length)).toBe(0);
  await page.goto('/faq/');
  expect(await page.locator('.pg-faq-item').evaluateAll(els => els.filter(e => (e as HTMLElement).offsetHeight - (e.querySelector('summary') as HTMLElement).offsetHeight < 20).length)).toBe(0);
});

test.describe('Ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 780 } });
  test('Kein Knopf ohne Funktion: Rezensionen aus, Menüknopf führt zur Fußzeile', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-reviews-all]')).toBeHidden();
    await expect(page.locator('#mobile-menu-btn')).toBeHidden();
    await page.getByRole('link', { name: 'Zu den Links in der Fußzeile' }).click();
    await expect(page.locator('#footer')).toBeInViewport();
  });
});
