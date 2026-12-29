import { test, expect } from '@playwright/test';

// Design-Runde 3 (22.12.2026): Menü „Fragen üben“, Fußzeile am Handy, Suche mit
// Synonymen, amtliche Fragen auf den Funkseiten, Zeichnungen, „Kurz gesagt“.
test.beforeEach(async ({ page }) => { await page.route(/plausible\.io/, (r) => r.abort()); });

test.describe('Menü „Fragen üben“', () => {
  for (const [path, long, label] of [['/', 'So lernst du', 'Fragen üben'], ['/en/', 'How it works', 'Practise']] as const) {
    test(`bricht bei 1024 px nicht um: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(path);
      await expect(page.locator('#practice-trigger')).toContainText(label);
      const link = page.locator('.site-nav .nav-link', { hasText: long }).first();
      expect(await link.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getClientRects().length; })).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const nav = (await page.locator('.site-nav').boundingBox())!;
      const logo = (await page.locator('.logo-link').boundingBox())!;
      const actions = (await page.locator('.site-actions').boundingBox())!;
      expect(nav.x - (logo.x + logo.width)).toBeGreaterThanOrEqual(12);
      expect(actions.x - (nav.x + nav.width)).toBeGreaterThanOrEqual(12);
    });
  }

  test('Übungsseiten markieren den Punkt, am Handy klappt er auf', async ({ page }) => {
    await page.goto('/sbf-see-navigationsaufgaben/');
    await expect(page.locator('#practice-trigger')).toHaveAttribute('aria-current', 'true');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#mobile-menu-btn').click();
    const body = page.locator('#mobile-acc-practice-body');
    const btn = page.locator('[aria-controls="mobile-acc-practice-body"]');
    if ((await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
    await expect(body.locator('a')).toHaveCount(6); // fünf Übungsseiten und die Nachtwache
    await expect(body.locator('a').first()).toBeVisible();
  });
});

test.describe('Fußzeile am Handy', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('Gruppen klappen auf, Rechtliches bleibt offen', async ({ page }) => {
    await page.goto('/kontakt/');
    const toggles = page.locator('footer .footer-toggle');
    await expect(toggles).toHaveCount(3);
    const link = page.locator('footer a[href="/sbf-binnen-pruefungsfragen/"]');
    await expect(link).toBeHidden();
    await toggles.nth(1).click();
    await expect(toggles.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await expect(link).toBeVisible();
    for (const href of ['/ueber-uns/', '/kontakt/', '/datenschutz/', '/impressum/']) await expect(page.locator(`footer a[href="${href}"]`)).toBeVisible();
  });
  test.describe('ohne JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('ist alles aufgeklappt', async ({ page }) => {
      await page.goto('/kontakt/');
      for (const link of await page.locator('footer .footer-links a').all()) await expect(link).toBeVisible();
    });
  });
});

test.describe('Suche', () => {
  const first = '#blog-list > .blog-row:visible h3';
  for (const [path, query, title] of [
    ['/blog/', 'Schwimmweste', /Rettungs/], ['/blog/', 'Augen', /Sehtest/], ['/blog/', 'MOB', /Mann-über-Bord/],
    ['/blog/', 'Kanal 16', /Seefunk/], ['/blog/', 'durchgefallen', /nicht bestanden/], ['/blog/', '15 PS', /15-PS-Regel/],
    ['/en/blog/', 'life vest', /Life Jacket/], ['/en/blog/', 'lost license', /Lost or Damaged/], ['/en/blog/', 'MOB', /Man-Overboard/],
  ] as const) {
    test(`${path} „${query}“ findet zuerst das Passende`, async ({ page }) => {
      await page.goto(path);
      await page.locator('#blog-search').fill(query);
      // Weiche Trennstellen im Titel zählen nicht mit.
      await expect.poll(async () => ((await page.locator(first).first().textContent()) ?? '').replace(/\u00AD/g, '')).toMatch(title);
    });
  }

  test('„Licht“ trifft nicht jede Pflicht; nach dem Löschen gilt wieder das Datum', async ({ page }) => {
    await page.goto('/blog/');
    const before = await page.locator('#blog-list > .blog-row h3').allTextContents();
    await page.locator('#blog-search').fill('Licht');
    expect(await page.locator('#blog-list > .blog-row:visible').count()).toBeLessThan(12);
    await page.locator('#blog-search').fill('');
    expect(await page.locator('#blog-list > .blog-row h3').allTextContents()).toEqual(before);
  });

  for (const [path, input, none, row] of [
    ['/blog/', '#blog-search', '#blog-noresults', '#blog-list > .blog-row:visible'], ['/en/blog/', '#blog-search', '#blog-noresults', '#blog-list > .blog-row:visible'],
    ['/faq/', '#faq-q', '[data-faq-none]', 'details.pg-faq-item:visible'], ['/en/faq/', '#faq-q', '[data-faq-none]', 'details.pg-faq-item:visible'],
  ] as const) {
    test(`${path} ohne Treffer: jedes Thema führt zu Treffern`, async ({ page }) => {
      await page.goto(path);
      const topics = await page.locator('[data-topic]').allTextContents();
      expect(topics.length).toBeGreaterThanOrEqual(6);
      for (const topic of topics) {
        await page.locator(input).fill('zzzz');
        await expect(page.locator(none)).toBeVisible();
        await page.locator('[data-topic]', { hasText: new RegExp(`^${topic}$`) }).click();
        await expect(page.locator(none)).toBeHidden();
        expect(await page.locator(row).count()).toBeGreaterThan(0);
        await expect(page.locator(input)).toBeFocused();
      }
    });
  }

  test('FAQ kennt Brille, Handy, Durchgefallen und Knoten', async ({ page }) => {
    await page.goto('/faq/');
    for (const q of ['Brille', 'Handy', 'Durchgefallen', 'Knoten']) {
      await page.locator('#faq-q').fill(q);
      expect(await page.locator('details.pg-faq-item:visible').count(), q).toBeGreaterThan(0);
    }
  });

  test('Artikelliste: Beschreibung nur ab Tablet-Breite', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/blog/');
    await expect(page.locator('.blog-row-desc:visible')).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator('.blog-row-desc:visible').first()).toBeVisible();
  });
});

test.describe('Funkseiten: fünf amtliche Fragen', () => {
  for (const [path, total] of [['/ubi/', 130], ['/src/', 180], ['/lrc/', 76], ['/en/ubi/', 130], ['/en/src/', 180], ['/en/lrc/', 76]] as const) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const quiz = page.locator('.rq [data-quiz]');
      const current = quiz.locator('.hq-item:not([hidden])');
      await expect(quiz.locator('.hq-item')).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        const correct = Number(await current.getAttribute('data-correct'));
        await current.locator('.hq-answer').nth(correct).click();
        await expect(current).toHaveAttribute('data-state', 'right');
        await expect(current.locator('[data-explanation]')).toBeVisible();
        await current.locator('[data-next]').click();
      }
      await expect(quiz.locator('[data-result-score]')).toContainText(/5 (von|of|out of) 5/);
      // Nach der Auswertung nur ein Knopf in die App, mit der amtlichen Fragenzahl.
      const cta = page.locator('.rq a.h-btn:visible');
      await expect(cta).toHaveCount(1);
      await expect(cta).toContainText(String(total));
      await expect(page.locator('.rq-price')).toContainText('€');
    });
  }
});

test.describe('Artikel', () => {
  for (const [path, title] of [['/blog/sbf-im-ausland-gueltig/', 'Kurz gesagt'], ['/en/blog/sbf-valid-abroad/', 'In short']] as const) {
    test(`Kurzfassung steht vor dem Text: ${path}`, async ({ page }) => {
      await page.goto(path);
      const box = page.locator('.article-body > .ar-short:first-child');
      await expect(box).toContainText(title);
      await expect(box.locator('dt')).toHaveCount(4);
    });
  }
  for (const path of ['/blog/anlegen-ablegen-hafenmanoever/', '/blog/mann-ueber-bord-manoever/', '/blog/richtig-ankern-grundlagen-ankerarten-fehler/', '/blog/festmacherleinen-fender-leinenfuehrung/', '/blog/ruderlage-drehkreis-bremsweg-manoevrierverhalten/',
    '/en/blog/docking-undocking-harbor-maneuvers/', '/en/blog/man-overboard-maneuver/', '/en/blog/anchoring-basics-anchor-types-mistakes/', '/en/blog/mooring-lines-fenders-securing-a-boat/', '/en/blog/rudder-turning-circle-stopping-distance-boat-handling/']) {
    test(`Zeichnung vollständig bei 320 px: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(path);
      const figs = page.locator('.ar-draw');
      expect(await figs.count()).toBeGreaterThan(0);
      // Die Zeichnung wird seitlich beschnitten; keine Beschriftung darf darunter leiden.
      const cut = await figs.evaluateAll((all) => all.flatMap((f) => { const b = f.querySelector('svg')!.getBoundingClientRect(); return [...f.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom; }).map((t) => t.textContent); }));
      expect(cut).toEqual([]);
      await expect(figs.first().locator('svg')).toHaveAttribute('aria-label', /.{40,}/);
    });
  }
});
