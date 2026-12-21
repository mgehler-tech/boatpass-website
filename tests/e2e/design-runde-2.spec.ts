import { test, expect, type Page } from '@playwright/test';
import { CATALOGS, TOPICS, practiceUrl, topicUrl } from '../../src/data/catalog';

/**
 * Design-Runde 2 (21.12.2026), die vier neuen Funktionen in DE und EN:
 * „Hier hakt es noch“ in der Auswertung, „So geht es weiter“ im Schein-Finder,
 * „Inhalt“ auf langen Seiten und der Wisch-Hinweis an Artikeltabellen.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
  // Sprünge scrollen dann sofort, die Positionen sind direkt messbar.
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const phone = { width: 375, height: 812 };
const desktop = { width: 1280, height: 900 };

test.describe('Auswertung: „Hier hakt es noch“', () => {
  /** Bogen 1 starten, die genannten Fragen falsch (Wert 1), alle anderen richtig (Wert 0) abgeben. */
  async function takeSheet(page: Page, lang: 'de' | 'en', wrong: Set<number>) {
    await page.goto(practiceUrl('binnen', lang));
    await page.locator('[data-pt-setup] input[value="1"]').check();
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    const qs = page.locator('fieldset.pt-q');
    await expect(qs).toHaveCount(30);
    const nums = await qs.evaluateAll(els => els.map(e => Number((e as HTMLElement).dataset.n)));
    for (const n of nums) await page.locator(`input[name="q${n}"][value="${wrong.has(n) ? 1 : 0}"]`).check({ force: true });
    await page.locator('.pt-submit').click();
    // Bei offenen Fragen käme erst der Dialog; hier ist alles beantwortet.
    await expect(page.locator('[data-pt-result]')).toBeVisible();
  }

  for (const lang of ['de', 'en'] as const) {
    test(`${lang}: die drei Themen mit den meisten Fehlern, absteigend, mit Link zum Üben`, async ({ page, request }) => {
      const data: { sheets: number[][]; questions: { n: number; url: string }[] } = await (await request.get(`/catalog-data/binnen-${lang}.json`)).json();
      const pageOf = new Map(data.questions.map(q => [q.n, q.url.split('#')[0]]));
      const byPage = new Map<string, number[]>();
      for (const n of data.sheets[0]) byPage.set(pageOf.get(n)!, [...(byPage.get(pageOf.get(n)!) ?? []), n]);
      const groups = [...byPage].sort((x, y) => y[1].length - x[1].length).slice(0, 4);
      // 4, 3, 2 und 1 Fehler: eindeutige Reihenfolge, das vierte Thema fällt raus.
      expect(groups.map(([, ns], i) => ns.length >= 4 - i)).toEqual([true, true, true, true]);
      await takeSheet(page, lang, new Set(groups.flatMap(([, ns], i) => ns.slice(0, 4 - i))));

      const names = new Map([
        [CATALOGS.basis.hub[lang], lang === 'de' ? 'Basisfragen' : 'Basic questions'],
        ...TOPICS.binnen.map(t => [topicUrl('binnen', t, lang), t.title[lang]] as [string, string]),
      ]);
      const box = page.locator('[data-pt-weak]');
      await expect(box.getByRole('heading', { level: 2 })).toHaveText(lang === 'de' ? 'Hier hakt es noch' : 'Where you still slip up');
      const links = box.getByRole('link');
      await expect(links).toHaveCount(3);
      for (const [i, [href]] of groups.slice(0, 3).entries()) {
        await expect(links.nth(i)).toHaveAttribute('href', href);
        await expect(links.nth(i)).toContainText(names.get(href)!);
        await expect(links.nth(i)).toContainText(`${4 - i} ${lang === 'de' ? 'falsch' : 'wrong'}`);
      }
      await links.first().click();
      await expect(page).toHaveURL(new RegExp(`${groups[0][0]}$`));
    });
  }

  test('ohne Fehler bleibt der Block weg', async ({ page }) => {
    await takeSheet(page, 'de', new Set());
    await expect(page.locator('[data-pt-verdict]')).toHaveText('Bestanden');
    await expect(page.locator('[data-pt-weak]')).toBeHidden();
  });
});

test.describe('Schein-Finder: „So geht es weiter“', () => {
  const finder = { de: '/tools/welcher-bootsfuehrerschein/', en: '/en/tools/which-boating-license/' };
  // Amtliche Gebühren. Jede muss auch auf der Seite ihres Scheins stehen, sonst läuft der Finder auseinander.
  const FEES = [
    { fee: ['130,78', '130.78'], pages: ['/sbf-binnen/', '/en/sbf-inland/'] },
    { fee: ['148,38', '148.38'], pages: ['/sbf-see/', '/en/sbf-coastal/'] },
    { fee: ['178,61', '178.61'], pages: ['/sbf-kosten/', '/en/sbf-costs/'] },
    { fee: ['108,71', '108.71'], pages: ['/ubi/', '/en/ubi/'] },
    { fee: ['127,88', '127.88'], pages: ['/src/', '/en/src/'] },
    { fee: ['187,48', '187.48'], pages: ['/lrc/', '/en/lrc/'] },
  ];

  /** Ergebnis direkt über die Adresse öffnen und die Schritte liefern; alle Ziele müssen antworten. */
  async function steps(page: Page, lang: 'de' | 'en', query: string) {
    await page.goto(`${finder[lang]}?${query}`);
    await expect(page.locator('#cfg-result')).toBeVisible();
    const block = page.locator('#cfg-result .res-next');
    for (const href of await block.locator('a').evaluateAll(els => els.map(e => e.getAttribute('href')!))) {
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
    return block;
  }

  test('SBF See mit SRC: fünf Schritte mit Gebühren', async ({ page }) => {
    const block = await steps(page, 'de', 'revier=see&motor=ueber&funk=kueste');
    await expect(block.getByRole('heading', { level: 2 })).toHaveText('So geht es weiter');
    await expect(block.locator('.res-next-title')).toHaveText(['Theorie lernen', 'Fahrschule für die Praxis', 'Zur Prüfung anmelden', 'Kosten im Blick', 'Funkzeugnis dazu: SRC']);
    await expect(block).toContainText('Prüfungsgebühr 148,38 €');
    await expect(block).toContainText('Gebühr 127,88 €');
    await expect(block.locator('a').first()).toHaveAttribute('href', '/sbf-see-pruefungsfragen/');
  });

  test('beide Scheine mit UBI und LRC: Kombigebühr und beide Funkzeugnisse', async ({ page }) => {
    const block = await steps(page, 'de', 'revier=beides&motor=ueber&funk=weltweit');
    await expect(block.locator('.res-next-title')).toHaveText(['Theorie lernen', 'Fahrschule für die Praxis', 'Zur Prüfung anmelden', 'Kosten im Blick', 'Funkzeugnis dazu: UBI', 'Funkzeugnis dazu: LRC']);
    for (const fee of ['178,61 €', '108,71 €', '187,48 €']) await expect(block).toContainText(fee);
  });

  test('nur Funk: Schritte fürs Funkzeugnis, ohne Fahrschule', async ({ page }) => {
    const block = await steps(page, 'de', 'revier=binnen&motor=unter&funk=ja');
    await expect(block.locator('.res-next-title')).toHaveText(['Theorie lernen', 'Am Funkgerät üben', 'Zur Prüfung anmelden', 'Kosten im Blick']);
    await expect(block).toContainText('UBI: 130 Fragen');
    await expect(block).toContainText('UBI 108,71 €');
  });

  test('ohne Pflichtschein und ohne Funk gibt es keine Schritte', async ({ page }) => {
    for (const query of ['revier=binnen&motor=unter&funk=nein', 'revier=bodensee&motor=ueber&funk=nein']) {
      await page.goto(`${finder.de}?${query}`);
      await expect(page.locator('#cfg-result .res-card')).toHaveCount(1);
      await expect(page.locator('.res-next')).toHaveCount(0);
    }
  });

  test('EN: dieselben Schritte mit englischen Zielen', async ({ page }) => {
    const block = await steps(page, 'en', 'revier=see&motor=ueber&funk=kueste');
    await expect(block.getByRole('heading', { level: 2 })).toHaveText('What comes next');
    await expect(block.locator('.res-next-title')).toHaveText(['Learn the theory', 'Boat school for the practical', 'Register for the exam', 'Costs at a glance', 'Add the radio certificate: SRC']);
    await expect(block).toContainText('€148.38');
    await expect(block).toContainText('€127.88');
    for (const href of await block.locator('a').evaluateAll(els => els.map(e => e.getAttribute('href')!))) expect(href).toMatch(/^\/en\//);
  });

  test('die Gebühren stehen so auf den Schein-Seiten', async ({ request }) => {
    for (const { fee, pages } of FEES) {
      for (const [i, path] of pages.entries()) {
        expect(await (await request.get(path)).text(), `${path}: ${fee[i]}`).toContain(fee[i]);
      }
    }
  });
});

test.describe('„Inhalt“ auf langen Seiten', () => {
  for (const [lang, path, label, unit] of [['de', '/sbf-binnen/', 'Inhalt', 'Abschnitte'], ['en', '/en/sbf-inland/', 'Contents', 'sections']] as const) {
    test(`${lang}: am Handy eingeklappt, ein Sprung klappt zu und landet unter dem Header`, async ({ page }) => {
      await page.setViewportSize(phone);
      await page.goto(path);
      const toc = page.locator('details.pg-toc-m');
      await expect(toc).toBeVisible();
      await expect(toc).not.toHaveAttribute('open', '');
      const links = toc.locator('a');
      const count = await links.count();
      expect(count).toBeGreaterThanOrEqual(4);
      await expect(toc.locator('summary')).toContainText(label);
      await expect(toc.locator('summary')).toContainText(`${count} ${unit}`);

      await toc.locator('summary').click();
      const link = links.nth(2);
      const [href, text] = [(await link.getAttribute('href'))!, (await link.textContent())!];
      await link.click();
      await expect(toc).not.toHaveAttribute('open', '');
      expect(new URL(page.url()).hash).toBe(href);
      // Die Überschrift steht frei unter dem fixierten Header, nicht dahinter und nicht weit darunter.
      const heading = page.locator('.pg-main h2').filter({ hasText: text });
      const gap = () => heading.evaluate(el => el.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom);
      await expect.poll(gap).toBeGreaterThanOrEqual(0);
      expect(await gap()).toBeLessThan(120);
    });
  }

  test('am Desktop steht stattdessen die Liste in der Seitenspalte', async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto('/sbf-binnen/');
    const rail = page.locator('nav.pg-toc');
    await expect(rail).toBeVisible();
    await expect(page.locator('details.pg-toc-m')).toBeHidden();
    await expect(rail.locator('a')).toHaveCount(await page.locator('details.pg-toc-m a').count());
  });
});

test.describe('Artikeltabellen: Wisch-Hinweis', () => {
  for (const [lang, path, hint] of [
    ['de', '/blog/sbf-binnen-vs-see/', 'Seitlich wischen für mehr Spalten'],
    ['en', '/en/blog/sbf-inland-vs-coastal/', 'Swipe sideways for more columns'],
  ] as const) {
    test(`${lang}: Hinweis nur bei Überlauf, erste Spalte bleibt stehen`, async ({ page }) => {
      await page.setViewportSize(phone);
      await page.goto(path);
      const box = page.locator('.article-body .ar-table').first();
      const note = page.locator('.article-body .ar-table + .ar-swipe').first();
      await expect(note).toBeVisible();
      await expect(note).toHaveText(hint);
      await expect(box).toHaveAttribute('data-more', '');

      const cell = box.locator('tbody tr > :first-child').first();
      const left = (await cell.boundingBox())!.x;
      await box.evaluate(el => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
      // Am Ende angekommen, verschwindet der Verlauf am rechten Rand.
      await expect.poll(() => box.evaluate(el => el.hasAttribute('data-more'))).toBe(false);
      expect(await box.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      expect(Math.abs((await cell.boundingBox())!.x - left)).toBeLessThanOrEqual(1);

      await page.setViewportSize(desktop);
      await expect(note).toBeHidden();
      await expect.poll(() => box.evaluate(el => el.hasAttribute('data-scroll'))).toBe(false);
    });
  }
});
