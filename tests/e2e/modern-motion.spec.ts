import { test, expect } from '@playwright/test';

/**
 * Bewegung auf Startseite und Scheinseiten: „Lichter bei Nacht“, belebte
 * App-Screens im Lernweg, Quiz-Reaktionen, Übergänge zwischen Seiten.
 */
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

const lit = ['top', 'green', 'red', 'stern'] as const;
const VIEWS = {
  ahead: ['top', 'green', 'red'],
  starboard: ['top', 'green'],
  astern: ['stern'],
  port: ['top', 'red'],
} as const;

for (const path of ['/', '/en/']) {
  test(`Lichter bei Nacht: jede Blickrichtung zeigt die richtigen Lichter und eine Regel (${path})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    for (const [view, on] of Object.entries(VIEWS)) {
      await page.locator(`[data-chip="${view}"]`).click();
      await expect(page.locator('.hn-view:visible')).toHaveCount(1);
      await expect(page.locator(`[data-view="${view}"]`)).toBeVisible();
      for (const l of lit) {
        const is = (on as readonly string[]).includes(l);
        await expect(page.locator(`[data-lamp="${l}"].is-on`)).toHaveCount(is ? 1 : 0);
        await expect(page.locator(`[data-light="${l}"].is-on`)).toHaveCount(is ? 1 : 0);
      }
      const rule = (await page.locator(`[data-view="${view}"] .hn-view-rule`).textContent())!.trim();
      await expect(page.locator('[data-night-status]')).toContainText(rule);
      await expect(page.locator('[data-night-range]')).toHaveAttribute('aria-valuetext', new RegExp(rule.slice(0, 12)));
    }
  });
}

test('Lichter bei Nacht: Regler per Tastatur, Ziehen am Bild', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const range = page.locator('[data-night-range]');
  await range.focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('12');
  await expect(page.locator('[data-view="starboard"]')).toBeVisible();

  const scene = page.locator('[data-night-scene]');
  await scene.scrollIntoViewIfNeeded();
  const b = (await scene.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - b.width / 4, b.y + b.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('[data-view="port"]')).toBeVisible();
});

test('mit Bewegung: Boot dreht sich einmal ein und bleibt von vorn stehen, Balken füllen sich', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('.hj-phone').scrollIntoViewIfNeeded();
  await expect(page.locator('.hj-phone')).toHaveClass(/hj-seen/);
  await page.locator('[data-night-scene]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-night-range]')).not.toHaveValue('0');
  await expect(page.locator('[data-night-range]')).toHaveValue('0', { timeout: 6000 });
  await expect(page.locator('[data-view="ahead"]')).toBeVisible();
});

test('reduzierte Bewegung: keine Deckel über den Screens, kein Übergang, Boot steht', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hj-live:visible')).toHaveCount(0);
  await page.locator('[data-night-scene]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await expect(page.locator('[data-night-range]')).toHaveValue('0');
  expect(await page.locator('.hh-panel').evaluate(e => getComputedStyle(e).getPropertyValue('view-transition-name'))).toMatch(/^(none|)$/);
});

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('alle vier Regeln und die fertigen Screens stehen im HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hn-view:visible')).toHaveCount(4);
    await expect(page.locator('.hn-control, .hn-lights').filter({ visible: true })).toHaveCount(0);
    await expect(page.locator('.hj-live:visible')).toHaveCount(0);
  });
});

for (const [from, link, to] of [['/fuehrerscheine/', '.lo-card', '/sbf-binnen/'], ['/', '.hh-catalog', '/sbf-binnen/'], ['/en/licenses/', '.lo-card', '/en/sbf-inland/']]) {
  test(`Seitenübergang ${from} → ${to}, jeder Name nur einmal je Seite`, async ({ page }) => {
    await page.addInitScript(() => addEventListener('pagereveal', e => { sessionStorage.vt = (e as Event & { viewTransition?: unknown }).viewTransition ? 'ja' : 'nein'; }));
    const unique = () => page.evaluate(() => {
      const n = [...document.querySelectorAll('[data-vt]')].map(e => e.getAttribute('data-vt'));
      return n.length > 0 && new Set(n).size === n.length;
    });
    await page.goto(from);
    expect(await unique()).toBe(true);
    await page.locator(link).first().click();
    await page.waitForURL(`**${to}`);
    await expect.poll(() => page.evaluate(() => sessionStorage.vt)).toBe('ja');
    expect(await unique()).toBe(true);
  });
}
