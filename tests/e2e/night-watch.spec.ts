import { test, expect, type Page } from '@playwright/test';

/**
 * Nachtwache (NightWatch.astro): eine Runde auf der Startseite, fünf im
 * Ratgeber „Lichterführung“. Die Abläufe laufen mit reduzierter Bewegung,
 * dann springen die Zustände; ein Test prüft den Weg mit Bewegung.
 */
const HOME = { de: '/', en: '/en/' } as const;
const GUIDE = { de: '/blog/lichterfuehrung-erklaert/', en: '/en/blog/navigation-lights-explained/' } as const;
const LANGS = ['de', 'en'] as const;
/** Richtige Antworten der festen ersten Wache: Grün, Hecklicht, Rot, von vorn, Rot. */
const RIGHT = ['hold', 'give', 'give', 'both', 'give'];

const watch = (page: Page) => page.locator('[data-watch]');
const step = (page: Page, name: string) => watch(page).locator(`[data-step="${name}"]`);

async function open(page: Page, url: string) {
  await page.goto(url);
  await watch(page).scrollIntoViewIfNeeded();
  await expect(watch(page)).toHaveAttribute('data-ready', '');
}
async function answer(page: Page, a: string) {
  await step(page, 'ask').locator(`[data-answer="${a}"]`).click();
  await expect(step(page, 'reveal')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

test.describe('reduzierte Bewegung', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

  for (const lang of LANGS) {
    test(`Startseite (${lang}): eine Runde, dann App oder volles Spiel`, async ({ page }) => {
      await open(page, HOME[lang]);
      await expect(watch(page).locator('[data-round]')).toHaveCount(0);
      await answer(page, 'give');
      await expect(step(page, 'reveal')).toHaveClass(/is-ok/);
      await expect(step(page, 'reveal').locator('[data-verdict]')).toBeFocused();
      await expect(step(page, 'ask')).toBeHidden();
      await expect(step(page, 'reveal').locator('[data-cta-position="night-watch-home"]')).toHaveAttribute('href', lang === 'de' ? '/app/' : '/en/app/');
      await step(page, 'reveal').locator('a.nw-link').click();
      await page.waitForURL(`**${GUIDE[lang]}#*`);
      await expect(page.locator('.ar-watch')).toBeInViewport();
    });

    test(`Ratgeber (${lang}): fünf Runden, Auswertung zählt richtig`, async ({ page }) => {
      await open(page, GUIDE[lang]);
      await expect(watch(page).locator('[data-round]')).toHaveCount(5);
      for (const [i, a] of RIGHT.entries()) {
        // Dritte Runde absichtlich falsch
        await answer(page, i === 2 ? 'hold' : a);
        await expect(step(page, 'reveal')).toHaveClass(i === 2 ? /is-no/ : /is-ok/);
        await step(page, 'reveal').locator('[data-next]').click();
      }
      await expect(step(page, 'end')).toBeVisible();
      await expect(step(page, 'end').locator('[data-end-title]')).toContainText(lang === 'de' ? '4 von 5' : '4 out of 5');
      await expect(watch(page).locator('[data-round].is-ok')).toHaveCount(4);
      await expect(watch(page).locator('[data-round].is-no')).toHaveCount(1);
      await expect(step(page, 'end').locator('[data-cta-position="night-watch-blog"]')).toBeVisible();

      await step(page, 'end').locator('[data-again]').click();
      await expect(step(page, 'ask')).toBeVisible();
      await expect(watch(page).locator('[data-round].is-ok, [data-round].is-no')).toHaveCount(0);
    });
  }

  test('falsche Antwort: Rot verlangt Ausweichen', async ({ page }) => {
    await open(page, '/');
    await answer(page, 'hold');
    await expect(step(page, 'reveal')).toHaveClass(/is-no/);
    await expect(step(page, 'reveal').locator('[data-verdict]')).toHaveText('Zu nah. Du weichst aus.');
  });

  test('unnötig ausgewichen ist kein Beinahe-Unfall', async ({ page }) => {
    await open(page, '/');
    await answer(page, 'both');
    await expect(step(page, 'reveal').locator('[data-verdict]')).toHaveText('Nicht ganz. Du weichst aus.');
  });

  test('frei drehen mitten in der Wache: zurück zur selben Runde', async ({ page }) => {
    await open(page, GUIDE.de);
    await answer(page, 'hold');
    await step(page, 'reveal').locator('[data-next]').click();
    await step(page, 'ask').locator('[data-free]').click();
    await expect(step(page, 'free').locator('[data-again]')).toHaveText('Zurück zur Nachtwache');
    await step(page, 'free').locator('[data-again]').click();
    await expect(watch(page).locator('[data-counter]')).toHaveText('2 von 5');
    await expect(watch(page).locator('[data-round].is-ok')).toHaveCount(1);
    await expect(step(page, 'ask').locator('[data-seen]')).toHaveText('Du siehst nur ein weißes Licht.');
  });

  test('Doppelklick auf „Nächstes Licht“ beantwortet nicht schon die nächste Runde', async ({ page }) => {
    await open(page, GUIDE.de);
    await answer(page, 'hold');
    await step(page, 'reveal').locator('[data-next]').evaluate(e => {
      (e as HTMLElement).click();
      document.querySelector('[data-watch] [data-answer="hold"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 }));
    });
    await expect(step(page, 'ask')).toBeVisible();
    await expect(watch(page).locator('[data-counter]')).toHaveText('2 von 5');
  });

  test('Handy: das nächste Licht ist ganz im Bild', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await open(page, GUIDE.de);
    await answer(page, 'hold');
    const next = step(page, 'reveal').locator('[data-next]');
    await next.evaluate(e => window.scrollBy({ top: e.getBoundingClientRect().bottom - innerHeight + 90, behavior: 'instant' }));
    await next.click();
    await expect(watch(page).locator('[data-lookout]')).toBeInViewport({ ratio: 0.99 });
  });

  test('frei drehen: Knöpfe, Tastatur, Ziehen, Regler springt nicht ans andere Ende', async ({ page }) => {
    await open(page, GUIDE.de);
    await step(page, 'ask').locator('[data-free]').click();
    const free = step(page, 'free');
    const range = free.locator('[data-range]');
    const RULES = { ahead: /beide nach Steuerbord/, starboard: /Du hältst Kurs/, astern: /Überholst du es/, port: /musst du ausweichen/ };
    for (const [view, rule] of Object.entries(RULES)) {
      await free.locator(`[data-goto="${view}"]`).click();
      await expect(free.locator(`[data-goto="${view}"]`)).toHaveAttribute('aria-pressed', 'true');
      await expect(free.locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(free.locator('[data-free-text]')).toHaveText(rule);
      await expect(range).toHaveAttribute('aria-valuetext', rule);
      await expect(watch(page).locator('[data-live]')).toHaveText(rule);
    }
    await range.focus();
    await page.keyboard.press('Home');
    await expect(range).toHaveValue('-180');
    await page.keyboard.press('ArrowRight');
    await expect(range).toHaveValue('-178');
    await page.keyboard.press('End');
    await expect(range).toHaveValue('180');

    await free.locator('[data-goto="ahead"]').click();
    const scene = watch(page).locator('[data-lookout]');
    await scene.scrollIntoViewIfNeeded();
    const b = (await scene.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 4, b.y + b.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect(free.locator('[data-goto="port"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('ohne WebGL läuft das Spiel mit stehendem Wasser', async ({ page }) => {
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type === 'webgl' ? null : (real as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof real;
    });
    await open(page, '/');
    await expect(watch(page).locator('[data-sea]')).toBeHidden();
    await answer(page, 'give');
  });
});

test('mit Bewegung: Antwort löst das Manöver aus, Anhalten stoppt das Bild', async ({ page }) => {
  await open(page, '/');
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await answer(page, 'give');
  await expect(watch(page).locator('[data-call]')).toHaveClass(/is-on/);
  await expect(watch(page).locator('[data-call]')).not.toHaveClass(/is-on/, { timeout: 6000 });

  const pause = watch(page).locator('[data-pause]');
  const picture = () => watch(page).locator('[data-ship]').evaluate(c => (c as HTMLCanvasElement).toDataURL());
  const moving = await picture();
  await expect.poll(picture).not.toBe(moving);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(200);
  const held = await picture();
  await page.waitForTimeout(400);
  expect(await picture()).toBe(held);
  expect(errors).toEqual([]);
});

/** Winkel, unter dem das Boot gerade zu sehen ist (Punkt „Du“ im Sektorenkreis). */
const angle = (page: Page) => watch(page).locator('[data-me]').first()
  .evaluate(e => Number(/rotate\((-?[\d.]+)/.exec(e.getAttribute('transform')!)![1]));

test('sofort geantwortet: es erscheint das Boot der neuen Runde', async ({ page }) => {
  await open(page, GUIDE.de);
  await answer(page, 'hold');
  await page.waitForTimeout(1200);
  await step(page, 'reveal').locator('[data-next]').click();
  await answer(page, 'give');
  const a = await angle(page);
  expect(a).toBeGreaterThan(150);
  expect(a).toBeLessThan(188);
});

test('Ziehen: nach dem Stillhalten dreht das Boot nicht weiter', async ({ page }) => {
  await open(page, GUIDE.de);
  await step(page, 'ask').locator('[data-free]').click();
  await page.waitForTimeout(1000);
  const b = (await watch(page).locator('[data-lookout]').boundingBox())!;
  await page.mouse.move(b.x + 200, b.y + 150);
  await page.mouse.down();
  await page.mouse.move(b.x + 400, b.y + 150, { steps: 6 });
  await page.waitForTimeout(400);
  const held = await angle(page);
  await page.mouse.up();
  await page.waitForTimeout(400);
  expect(await angle(page)).toBe(held);
});

test('Druck: die vier Regeln statt der Knöpfe', async ({ page }) => {
  await open(page, GUIDE.de);
  await page.emulateMedia({ media: 'print' });
  await expect(watch(page).locator('[data-static-rule]:visible')).toHaveCount(4);
  await expect(watch(page).locator('button:visible')).toHaveCount(0);
});

test('das Spiel lädt erst in der Nähe und nur im passenden Ratgeber', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', r => { if (/\/night-watch\.[^/]+\.js/.test(r.url())) loaded.push(r.url()); });
  await page.goto('/');
  await page.waitForTimeout(800);
  expect(loaded).toEqual([]);
  await watch(page).scrollIntoViewIfNeeded();
  await expect(watch(page)).toHaveAttribute('data-ready', '');
  expect(loaded).toHaveLength(1);
  await page.goto('/blog/schallsignale-sbf-erklaert/');
  await expect(watch(page)).toHaveCount(0);
});

test('Skript nicht ladbar: die vier Regeln stehen da', async ({ page }) => {
  await page.route(/\/night-watch\.[^/]+\.js/, r => r.abort());
  await page.goto('/');
  await watch(page).scrollIntoViewIfNeeded();
  await expect(watch(page).locator('[data-static-rule]:visible')).toHaveCount(4);
  await expect(watch(page).locator('.nw-game')).toBeHidden();
});

for (const path of [HOME.de, GUIDE.de, GUIDE.en]) {
  test(`375 px: nichts ragt seitlich hinaus (${path})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, path);
    await answer(page, 'both');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    const over = await watch(page).evaluate(w => [...w.querySelectorAll('button, a, p, h3')].filter(e => (e as HTMLElement).offsetParent && e.getBoundingClientRect().right > 376 && !e.classList.contains('sr-only')).length);
    expect(over).toBe(0);
  });
}

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const path of [HOME.de, HOME.en, GUIDE.de]) {
    test(`Nachtbild und vier Regeln stehen im HTML (${path})`, async ({ page }) => {
      await page.goto(path);
      await expect(watch(page).locator('[data-static-rule]:visible')).toHaveCount(4);
      await expect(watch(page).locator('button:visible')).toHaveCount(0);
    });
  }
});
