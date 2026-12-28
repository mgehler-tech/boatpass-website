import { test, expect, type Page } from '@playwright/test';
import { ARTICLE_QUESTIONS } from '../../src/data/article-questions';
import { CHECKLISTS } from '../../src/data/checklists';

/**
 * Design-Runde 4 (23.12.2026): Lade- und Fehlerzustand im Fragebogen, Rückmeldung
 * im Selbsttest ohne Farbhinweis, Kopfzeile auf sehr schmalen Bildschirmen.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

const PAPER = '/sbf-binnen-pruefungsfragen/fragebogen/';

test.describe('Fragebogen laden', () => {
  test('Ladefehler: Auswahl bleibt stehen, derselbe Knopf versucht es noch einmal', async ({ page }) => {
    let fail = true;
    await page.route(/\/catalog-data\//, r => (fail ? r.abort() : r.continue()));
    await page.goto(PAPER);
    const start = page.locator('[data-pt-start]');
    await start.click();
    await expect(page.locator('[data-pt-error]')).toContainText('konnten nicht geladen werden');
    await expect(page.locator('[data-pt-setup]')).toBeVisible();
    await expect(page.locator('[data-pt-bar]')).toBeHidden();
    await expect(start).toHaveText('Zufallsbogen starten');

    fail = false;
    await start.click();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
  });

  test('Langsame Verbindung: der Knopf sagt, dass geladen wird', async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>(res => { release = res; });
    await page.route(/\/catalog-data\//, async r => { await gate; await r.continue(); });
    await page.goto(PAPER);
    const start = page.locator('[data-pt-start]');
    await start.click();
    await expect(start).toHaveText('Fragen werden geladen …');
    await expect(start).toHaveAttribute('aria-busy', 'true');
    release();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
  });
});

test('Selbsttest nennt nach einer falschen Antwort den richtigen Buchstaben', async ({ page }) => {
  for (const [path, text] of [
    ['/sbf-binnen-pruefungsfragen/wetter-umwelt-sicherheit/', 'Leider falsch. Richtig ist Antwort '],
    ['/en/sbf-inland-exam-questions/weather-environment-safety/', 'Not quite. The correct answer is '],
  ]) {
    await page.goto(path);
    await page.locator('[data-cq-mode="test"]').click();
    const card = page.locator('[data-q]').first();
    await card.locator('.cq-a:not([data-correct]) .cq-pick').first().click();
    const key = (await card.locator('.cq-a[data-correct] .cq-key').textContent())!.trim();
    await expect(card.locator('.cq-verdict')).toHaveText(`${text}${key}.`);
  }
});

test('Menüknopf bleibt auch bei 280 und 195 px im Bild', async ({ page }) => {
  for (const width of [280, 195]) {
    await page.setViewportSize({ width, height: 653 });
    await page.goto('/app/');
    const box = (await page.locator('#mobile-menu-btn').boundingBox())!;
    expect(box.x + box.width, `${width} px`).toBeLessThanOrEqual(width);
    // DE|EN gehört auf jede Breite.
    await expect(page.locator('.lang-switcher')).toBeInViewport();
  }
});

test('Zugeklappte Menüzeilen sind gleich hoch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#mobile-menu-btn').click();
  const tops = await page.locator('#mobile-menu .mobile-nav-link').evaluateAll(els => els.map(e => e.getBoundingClientRect().top));
  const steps = tops.slice(1).map((t, i) => Math.round(t - tops[i]));
  expect(new Set(steps).size, steps.join(', ')).toBe(1);
});

const TOPIC = {
  de: { path: '/sbf-binnen-pruefungsfragen/wetter-umwelt-sicherheit/', count: 12, again: 'Neu beginnen', undo: 'Rückgängig', next: 'Nächste Frage', toEnd: 'Zum Ergebnis', score: '10 von 12 richtig', repeat: '2 falsche wiederholen', all: 'Alle 12 noch einmal', perfect: 'Alles richtig', progress: '3 von 12: 2 richtig, 1 falsch' },
  en: { path: '/en/sbf-inland-exam-questions/weather-environment-safety/', count: 12, again: 'Start over', undo: 'Undo', next: 'Next question', toEnd: 'See result', score: '10 of 12 correct', repeat: 'Repeat 2 wrong ones', all: 'All 12 again', perfect: 'All correct', progress: '3 of 12: 2 correct, 1 wrong' },
} as const;

/** Fragen der laufenden Runde beantworten; `wrong` nennt die Positionen mit falscher Antwort. */
async function answer(page: Page, count: number, wrong: number[] = []) {
  await page.evaluate(({ count, wrong }) => {
    [...document.querySelectorAll<HTMLElement>('[data-q]:not([hidden])')].slice(0, count).forEach((card, i) => {
      card.querySelector<HTMLElement>(wrong.includes(i) ? '.cq-a:not([data-correct]) .cq-pick' : '.cq-a[data-correct] .cq-pick')!.click();
    });
  }, { count, wrong });
}

for (const lang of ['de', 'en'] as const) {
  const t = TOPIC[lang];
  test.describe(`Selbsttest je Thema (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(t.path);
      await page.locator('[data-cq-mode="test"]').click();
    });

    test('Antworten überstehen Umschalten und Neuladen, „Neu beginnen“ ist umkehrbar', async ({ page }) => {
      const progress = page.locator('[data-cq-progress-text]');
      const again = page.locator('[data-cq-again]');
      await expect(again).toBeHidden();
      await answer(page, 3, [1]);
      await expect(progress).toHaveText(t.progress);
      const letters = () => page.locator('[data-q]').first().locator('.cq-a-text').allTextContents();
      const order = await letters();

      await page.locator('[data-cq-mode="read"]').click();
      await expect(page.locator('.cq-verdict:visible')).toHaveCount(0);
      await page.locator('[data-cq-mode="test"]').click();
      await expect(progress).toHaveText(t.progress);
      expect(await letters()).toEqual(order);
      await page.reload();
      await expect(progress).toHaveText(t.progress);
      await expect(page.locator('[data-q][data-answered]')).toHaveCount(3);
      await expect(page.locator('.cq-a.is-chosen-wrong')).toHaveCount(1);
      expect(await letters()).toEqual(order);

      await expect(again).toHaveText(t.again);
      await again.click();
      await expect(page.locator('[data-q][data-answered]')).toHaveCount(0);
      await expect(again).toHaveText(t.undo);
      await again.click();
      await expect(progress).toHaveText(t.progress);
      await expect(again).toHaveText(t.again);
    });

    test('„Nächste Frage“ springt zur nächsten offenen Frage, frei unter die Leiste', async ({ page }) => {
      const cards = page.locator('[data-q]');
      await cards.nth(1).locator('.cq-pick').first().click();
      await cards.nth(0).locator('.cq-pick').first().click();
      const next = cards.nth(0).locator('.cq-next');
      await expect(next).toHaveText(t.next);
      await next.click();
      // Frage 2 ist schon beantwortet, also Frage 3.
      await expect(cards.nth(2).locator('.cq-q')).toBeFocused();
      const [card, bar] = [(await cards.nth(2).boundingBox())!, (await page.locator('[data-cq-bar]').boundingBox())!];
      expect(card.y).toBeGreaterThanOrEqual(bar.y + bar.height);
      expect(card.y).toBeLessThan(bar.y + bar.height + 40);
    });

    test('Ergebnis am Ende, nur die falschen wiederholen, dann alles neu', async ({ page }) => {
      const end = page.locator('[data-cq-end]');
      await answer(page, t.count - 1, [2, 5]);
      await expect(end).toBeHidden();
      await page.locator('[data-q]').last().locator('.cq-a[data-correct] .cq-pick').click();
      await expect(end).toBeVisible();
      await expect(end.locator('[data-cq-end-title]')).toHaveText(t.score);
      await expect(end.locator('.is-wrong')).toHaveCount(2);
      await expect(end.locator('.is-right')).toHaveCount(t.count - 2);
      const last = page.locator('[data-q]').last().locator('.cq-next');
      await expect(last).toHaveText(t.toEnd);
      await last.click();
      await expect(end).toBeFocused();
      await expect(end).toBeInViewport();
      await end.locator('.is-wrong').first().click();
      await expect(page.locator('[data-q]').nth(2).locator('.cq-q')).toBeFocused();

      const repeat = end.locator('[data-cq-repeat]');
      await expect(repeat).toHaveText(t.repeat);
      await repeat.click();
      await expect(page.locator('[data-q]:visible')).toHaveCount(2);
      await expect(page.locator('.cq-app:visible')).toHaveCount(0);
      await expect(end).toBeHidden();
      await page.reload();
      await expect(page.locator('[data-q]:visible')).toHaveCount(2);
      await answer(page, 2);
      await expect(end.locator('[data-cq-end-title]')).toHaveText(t.perfect);
      await expect(repeat).toBeHidden();

      const all = end.locator('[data-cq-all]');
      await expect(all).toHaveText(t.all);
      await all.click();
      await expect(page.locator('[data-q]:visible')).toHaveCount(t.count);
      await expect(page.locator('[data-q][data-answered]')).toHaveCount(0);
      await page.locator('[data-cq-mode="read"]').click();
      await expect(end).toBeHidden();
    });
  });
}

test.describe('Suche in den Fragen', () => {
  for (const s of [
    { lang: 'de', path: '/sbf-binnen-pruefungsfragen/', word: 'Schleuse', meta: /^Frage \d+ · /, status: /^\d+ Fragen mit „Schleuse“$/, none: 'Keine Frage mit „Hubschrauberx“', number: 'Frage 157', hash: '#frage-157', more: /^Weitere \d+ anzeigen$/ },
    { lang: 'en', path: '/en/sbf-coastal-exam-questions/', word: 'buoy', meta: /^Question \d+ · /, status: /^\d+ questions with “buoy”$/, none: 'No question with “Hubschrauberx”', number: 'Question 157', hash: '#question-157', more: /^Show \d+ more$/ },
  ]) {
    test(`${s.lang}: Wort, Nummer und kein Treffer`, async ({ page }) => {
      await page.goto(s.path);
      const input = page.locator('[data-qs-input]');
      const hits = page.locator('.qs-hit');
      const status = page.locator('[data-qs-status]');
      const topics = page.locator('[data-qs-topics]');
      await input.fill(s.word);
      await expect(status).toHaveText(s.status);
      await expect(topics).toBeHidden();
      await expect(hits).toHaveCount(8);
      await expect(hits.first().locator('.qs-meta')).toHaveText(s.meta);
      await expect(hits.first().locator('mark').first()).toBeVisible();
      const total = Number((await status.textContent())!.match(/\d+/)![0]);
      const more = page.locator('[data-qs-more]');
      await expect(more).toHaveText(s.more);
      await more.click();
      await expect(hits).toHaveCount(total);
      await expect(hits.nth(8)).toBeFocused();

      await input.fill('Hubschrauberx');
      await expect(status).toContainText(s.none);
      await expect(topics).toBeVisible();

      await input.fill('157');
      await expect(status).toHaveText(s.number);
      await expect(hits).toHaveCount(1);
      await hits.first().click();
      await expect(page).toHaveURL(new RegExp(`${s.hash}$`));
      await expect(page.locator(s.hash)).toBeInViewport();
      // Zurück: Die Suche steht noch da.
      await page.goBack();
      await expect(input).toHaveValue('157');
      await expect(hits).toHaveCount(1);
      await input.fill('');
      await expect(topics).toBeVisible();
      await expect(hits.first()).toBeHidden();
    });
  }

  test('findet Wortformen und zeigt die passende Antwort, wenn das Wort nur dort steht', async ({ page }) => {
    await page.goto('/sbf-binnen-pruefungsfragen/');
    await page.locator('[data-qs-input]').fill('Schleuse');
    await page.locator('[data-qs-more]').click();
    await expect(page.locator('.qs-hit mark', { hasText: /geschleust|schleus/i }).first()).toBeVisible();
    await expect(page.locator('.qs-hit .qs-a mark').first()).toBeVisible();
  });

  test('Ladefehler: Hinweis statt leerer Liste, der nächste Versuch klappt', async ({ page }) => {
    let fail = true;
    await page.route(/\/catalog-data\//, r => (fail ? r.abort() : r.continue()));
    await page.goto('/sbf-see-pruefungsfragen/');
    const input = page.locator('[data-qs-input]');
    await input.fill('Nebel');
    await expect(page.locator('[data-qs-status]')).toContainText('konnten nicht geladen werden');
    await expect(page.locator('[data-qs-topics]')).toBeVisible();
    fail = false;
    await input.fill('Nebe');
    await expect(page.locator('.qs-hit').first()).toBeVisible();
  });
});

test.describe('Amtliche Fragen in Artikeln', () => {
  test('jede steht am Ende des Abschnitts, der sie erklärt (DE und EN)', async ({ page, request }) => {
    test.setTimeout(120_000);
    // Eine eigene Seite zum Zerlegen: 66 Artikel ganz zu laden dauerte zu lange.
    await page.goto('about:blank');
    for (const ref of ARTICLE_QUESTIONS) {
      for (const [lang, prefix] of [['de', '/blog/'], ['en', '/en/blog/']] as const) {
        const [slug, heading] = ref[lang];
        const html = await (await request.get(`${prefix}${slug}/`)).text();
        const found = await page.evaluate((h) => {
          const body = new DOMParser().parseFromString(h, 'text/html').querySelector('.article-body');
          const boxes = body?.querySelectorAll('.aq') ?? [];
          let el = boxes[0]?.previousElementSibling;
          while (el && !/^H[23]$/.test(el.tagName)) el = el.previousElementSibling;
          return { count: boxes.length, heading: el?.id, num: boxes[0]?.querySelector('.cq-num')?.textContent?.trim() };
        }, html);
        expect(found, `${lang} ${slug}`).toEqual({ count: 1, heading, num: expect.stringContaining(` ${ref.n},`) });
      }
    }
  });

  for (const [path, title, wrong, more] of [
    ['/blog/ausweichregeln-vorfahrt-wasser/', 'So wird das gefragt', 'Leider falsch. Richtig ist Antwort ', /Alle \d+ Fragen zu „/],
    [`/en/blog/${ARTICLE_QUESTIONS.find(r => r.de[0] === 'ausweichregeln-vorfahrt-wasser')!.en[0]}/`, 'How the exam asks it', 'Not quite. The correct answer is ', /All \d+ questions on “/],
  ] as const) {
    test(`Antwort bleibt verdeckt, bis gewählt ist: ${path}`, async ({ page }) => {
      await page.goto(path);
      const box = page.locator('.aq');
      await expect(box.locator('.aq-title')).toHaveText(title);
      await expect(box.locator('.cq-x')).toBeHidden();
      await expect(box.locator('.cq-tag')).toBeHidden();
      await box.locator('.cq-a:not([data-correct]) .cq-pick').first().click();
      const key = (await box.locator('.cq-a[data-correct] .cq-key').textContent())!.trim();
      await expect(box.locator('.cq-verdict')).toHaveText(`${wrong}${key}.`);
      await expect(box.locator('.cq-x')).toBeVisible();
      const link = box.locator('.aq-more a');
      await expect(link).toHaveText(more);
      await link.click();
      await expect(page.locator('.cq').first()).toBeVisible();
    });
  }

  test('Ohne Skript steht die Lösung da', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/blog/ausweichregeln-vorfahrt-wasser/');
    await expect(page.locator('.aq .cq-tag')).toBeVisible();
    await expect(page.locator('.aq .cq-x')).toBeVisible();
    await context.close();
  });
});

test.describe('Kosten-Grafik für Binnen, See und beide', () => {
  for (const [path, sums, course, open] of [
    ['/sbf-kosten/', ['ab 140,77 €', 'ab 158,37 €', 'ab 195,59 €'], 'rund 500–650 €', 'je nach Anbieter'],
    ['/en/sbf-costs/', ['from €140.77', 'from €158.37', 'from €195.59'], 'around €500–650', 'depends on the provider'],
  ] as const) {
    test(`Umschalten wechselt Summe und Kurs: ${path}`, async ({ page }) => {
      await page.goto(path);
      // Je nach Breite steht die Grafik im Kopf oder im Überblick, nie doppelt.
      const box = page.locator('.cb').filter({ visible: true });
      await expect(box).toHaveCount(1);
      const shown = box.locator('.cb-plan:visible');
      for (const [i, sum] of sums.entries()) {
        await box.locator('.cb-tab').nth(i).click();
        await expect(shown).toHaveCount(1);
        await expect(shown.locator('.cb-sum').first()).toHaveText(sum);
        await expect(shown.locator('.cb-sum').last()).toHaveText(i === 2 ? open : course);
        expect((await box.locator('.cb-tab').nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      // Pfeiltasten wechseln wie in jeder Optionsgruppe.
      await page.keyboard.press('ArrowLeft');
      await expect(shown.locator('.cb-sum').first()).toHaveText(sums[1]);
    });
  }
});

test.describe('App-Vergleich: „Welche passt zu dir?“', () => {
  for (const [path, both, single] of [
    ['/sbf-app/', 'Apps von Ralf Goritz', 'Bootsschule1'],
    ['/en/sbf-app/', 'Apps by Ralf Goritz', 'Bootsschule1'],
  ] as const) {
    test(`Namen öffnen ihre Zeile: ${path}`, async ({ page }) => {
      await page.goto(path);
      const row = (id: string) => page.locator(`#app-${id}`);
      await expect(row('goritz-binnen').locator('.cmp-more')).toBeHidden();
      await page.locator('.pg-picks').getByRole('link', { name: both }).click();
      for (const id of ['goritz-binnen', 'goritz-see']) {
        await expect(row(id).locator('.cmp-more')).toBeVisible();
        await expect(row(id).locator('.cmp-toggle')).toHaveAttribute('aria-expanded', 'true');
      }
      await expect(row('goritz-binnen').locator('.cmp-row')).toBeInViewport();
      await expect(row('goritz-binnen').locator('.cmp-toggle')).toBeFocused();
      await page.locator('.pg-picks').getByRole('link', { name: single }).click();
      await expect(row('bootsschule1').locator('.cmp-more')).toBeVisible();
      // Jeder Link hat ein Ziel auf der Seite.
      const missing = await page.locator('.pg-picks a').evaluateAll((as) => as.filter((a) => !document.querySelector((a as HTMLAnchorElement).hash)).length);
      expect(missing).toBe(0);
    });
  }
});

test('Deutsche Seiten sagen „Schein“ statt „Lizenz“, Rechtstexte ausgenommen', async ({ page, request }) => {
  test.setTimeout(120_000);
  const urls = [...(await (await request.get('/sitemap-0.xml')).text()).matchAll(/<loc>https:\/\/boatpass\.de(\/[^<]*)<\/loc>/g)]
    .map((m) => m[1]).filter((u) => !u.startsWith('/en/') && u !== '/nutzungsbedingungen/');
  expect(urls.length).toBeGreaterThan(100);
  await page.goto('about:blank');
  const hits: string[] = [];
  for (const url of urls) {
    const html = await (await request.get(url)).text();
    const found = await page.evaluate((h) => {
      const doc = new DOMParser().parseFromString(h, 'text/html');
      doc.querySelectorAll('script:not([type="application/ld+json"]), style').forEach((el) => el.remove());
      return doc.documentElement.textContent!.match(/.{0,30}lizenz.{0,20}/i)?.[0];
    }, html);
    if (found) hits.push(`${url}: ${found.trim()}`);
  }
  expect(hits).toEqual([]);
});

test.describe('Fragebögen: bestandene Bögen bleiben sichtbar', () => {
  // Amtlichen Bogen ausfüllen: `wrong` Fragen falsch, der Rest richtig.
  async function take(page: Page, sheet: number, wrong: number) {
    await page.locator('.pt-sheet-grid .pt-sheet').nth(sheet - 1).click();
    await page.locator('[data-pt-start]').click();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
    await page.evaluate((w) => {
      [...document.querySelectorAll('fieldset.pt-q')].reverse().forEach((fs, i) => {
        fs.querySelector<HTMLInputElement>(i < w ? '.pt-opt:not([data-orig="0"]) input' : '.pt-opt[data-orig="0"] input')!.click();
      });
    }, wrong);
    await page.locator('[data-pt-bar-submit]').click();
    await expect(page.locator('[data-pt-verdict]')).toBeVisible();
    await page.locator('[data-pt-again]').click();
  }

  for (const [path, passed, failed, kept, clear, gone, undo] of [
    ['/sbf-binnen-pruefungsfragen/fragebogen/', 'Amtlicher Fragebogen 2, beste Punktzahl 28 von 30, bestanden', 'Amtlicher Fragebogen 3, beste Punktzahl 20 von 30, noch nicht bestanden', '1 von 15 bestanden. Gespeichert nur in diesem Browser.', 'Löschen', 'Ergebnisse gelöscht.', 'Rückgängig'],
    ['/en/sbf-coastal-exam-questions/practice-test/', 'Official paper 2, best score 28 of 30, passed', 'Official paper 3, best score 20 of 30, not passed yet', '1 of 15 passed. Stored only in this browser.', 'Delete', 'Results deleted.', 'Undo'],
  ] as const) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const line = page.locator('[data-pt-kept]');
      await expect(line).toBeHidden();
      await take(page, 2, 2);
      await take(page, 3, 10);
      // Ein schlechterer Versuch überschreibt den besten nicht.
      await take(page, 2, 12);
      await page.reload();
      await expect(page.getByRole('radio', { name: passed, exact: true })).toBeVisible();
      await expect(page.getByRole('radio', { name: failed, exact: true })).toBeVisible();
      await expect(page.locator('.pt-sheet-face.is-passed')).toHaveCount(1);
      await expect(page.locator('.pt-best')).toHaveText(['28/30', '20/30']);
      await expect(line.locator('[data-pt-kept-text]')).toHaveText(kept);

      await line.getByRole('button', { name: clear }).click();
      await expect(page.locator('.pt-best')).toHaveCount(0);
      await expect(line.locator('[data-pt-kept-text]')).toHaveText(gone);
      await line.getByRole('button', { name: undo }).click();
      await expect(page.locator('.pt-best')).toHaveCount(2);
      await line.getByRole('button', { name: clear }).click();
      await page.reload();
      await expect(line).toBeHidden();
      expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('pt-best')))).toEqual([]);
    });
  }
});

test.describe('Checklisten zum Abhaken und Drucken', () => {
  const pages = (pdf: Buffer) => (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;

  for (const list of CHECKLISTS) for (const lang of ['de', 'en'] as const) {
    const path = `${lang === 'de' ? '/blog/' : '/en/blog/'}${list.slug[lang]}/`;
    test(`alle Gruppen, Haken bleiben, eine Seite A4: ${path}`, async ({ page }) => {
      await page.addInitScript(() => { window.print = () => { document.documentElement.dataset.printed = '1'; }; });
      await page.goto(path);
      const box = page.locator('.ckl');
      // Kein Abschnitt ist beim Umschreiben des Artikels verloren gegangen.
      await expect(box.locator('.ckl-group .ckl-label')).toHaveText(list.groups.map((g) => g.label[lang]));
      const items = box.locator('.ckl-item');
      const total = await items.count();
      expect(total).toBeGreaterThan(20);
      await items.nth(0).click();
      await items.nth(3).click();
      const count = box.locator('[data-ckl-count]');
      await expect(count).toHaveText(lang === 'de' ? `2 von ${total} erledigt` : `2 of ${total} done`);
      await page.reload();
      await expect(count).toHaveText(lang === 'de' ? `2 von ${total} erledigt` : `2 of ${total} done`);
      await expect(items.nth(3).locator('input')).toBeChecked();

      const clear = box.locator('[data-ckl-clear]');
      await clear.click();
      await expect(items.locator('input:checked')).toHaveCount(0);
      await clear.click();
      await expect(items.locator('input:checked')).toHaveCount(2);

      await box.locator('[data-ckl-print]').click();
      await expect(page.locator('html')).toHaveAttribute('data-printed', '1');
      expect(pages(await page.pdf({ preferCSSPageSize: true }))).toBe(1);
      await page.emulateMedia({ media: 'print' });
      await expect(box.locator('.ckl-sheet-title')).toHaveText(list.title[lang]);
      await expect(page.locator('.ar-title')).toBeHidden();
      await page.emulateMedia({ media: null });
      // Danach druckt der Browser wieder den ganzen Artikel.
      await page.keyboard.press('Shift');
      await expect(page.locator('html')).not.toHaveClass(/print-list/);
      expect(pages(await page.pdf({ preferCSSPageSize: true }))).toBeGreaterThan(2);
    });
  }
});

test('Gedruckt wird ohne Menü, Knöpfe und App-Hinweise, auch aus dem Nachtmodus dunkel auf weiß', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  for (const path of ['/blog/ausweichregeln-vorfahrt-wasser/', '/en/sbf-costs/', '/sbf-binnen-pruefungsfragen/wetter-umwelt-sicherheit/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.emulateMedia({ media: 'print' });
    for (const gone of ['.site-header', '.site-footer', '.cta-banner-wrap', '.h-btn', '.cq-app', '#blog-inline-cta', '.cq-toolbar']) {
      await expect(page.locator(gone).filter({ visible: true }), `${path} ${gone}`).toHaveCount(0);
    }
    const ink = await page.locator('main p').filter({ visible: true }).first().evaluate((el) => getComputedStyle(el).color.match(/[\d.]+/g)!.slice(0, 3).map(Number));
    expect(Math.max(...ink), path).toBeLessThan(140);
    await page.emulateMedia({ media: null });
  }
});
