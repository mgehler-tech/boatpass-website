import { test, expect } from '@playwright/test';

/** Fehler aus der Bug-Suche vom 27.12.2026, damit sie nicht zurückkommen. */
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

for (const [path, width] of [['/sbf-basisfragen/', 1440], ['/sbf-basisfragen/', 375], ['/en/sbf-basic-questions/', 1440], ['/en/sbf-basic-questions/', 375]] as const) {
  test(`Themen-Sprungmarken liegen frei unter Kopfzeile und Leiste (${path}, ${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto(path);
    const ids = await page.locator('.cq-group[id]').evaluateAll(els => els.map(e => e.id));
    expect(ids.length).toBeGreaterThan(3);
    for (const id of ids) {
      await page.evaluate(h => { location.hash = h; }, id);
      await expect.poll(() => page.evaluate((h) => {
        const title = document.getElementById(h)!.querySelector('h2')!.getBoundingClientRect();
        const bar = document.querySelector('.cq-toolbar')!.getBoundingClientRect();
        return title.top >= bar.bottom && title.bottom < innerHeight;
      }, id), { message: id }).toBe(true);
    }
  });
}

test('Reduzierte Bewegung: keine Übergänge, die Anker im halbfertigen Layout treffen lassen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/sbf-basisfragen/#frage-38');
  expect(await page.locator('#frage-38').evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
});

test('Aus dem Speicher geholte Seite übernimmt die zuletzt gewählte Darstellung', async ({ page }) => {
  await page.goto('/faq/');
  const html = page.locator('html');
  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => {
      localStorage.setItem('theme', t);
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    }, theme);
    await expect(html).toHaveClass(theme === 'dark' ? /(^| )dark( |$)/ : /^(?!.*\bdark\b)/);
    await expect(page.locator(`button.theme-choice[data-theme-set="${theme}"]`).first()).toHaveAttribute('aria-pressed', 'true');
  }
});

test('Lichter bei Nacht: am linken Ende bleibt der Griff links', async ({ page }) => {
  await page.goto('/');
  const range = page.locator('[data-night-range]');
  await range.focus();
  await page.keyboard.press('Home');
  await expect(range).toHaveValue('-180');
  await expect(page.locator('[data-view="astern"]')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('-178');
  await page.keyboard.press('End');
  await expect(range).toHaveValue('180');
});

test('Ohne JavaScript keine Knöpfe ohne Wirkung', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.hh-chips')).toBeHidden();
  await expect(page.locator('.hhq-item:visible .hhq-expl')).toBeVisible();
  await page.goto('/blog/');
  await expect(page.locator('.blog-toolbar')).toBeHidden();
  expect(await page.locator('.blog-row:visible').count()).toBeGreaterThan(50);
  await context.close();
});

test('Blog: gleiche Zähler je Kategorie auf Deutsch und Englisch', async ({ page }) => {
  const counts = async (path: string) => {
    await page.goto(path);
    return (await page.locator('.cat-btn .cat-count').allInnerTexts()).map(Number);
  };
  expect(await counts('/en/blog/')).toEqual(await counts('/blog/'));
});

test('Kostenrechner: drei Lernwege in einer Reihe bei 1024 px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/sbf-kosten/');
  const tops = await page.locator('.cc-opt:has([name="cc-way"])').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().top)));
  expect(tops).toHaveLength(3);
  expect(new Set(tops).size).toBe(1);
});
