import { test, expect } from '@playwright/test';
import { expectMigrated } from './helpers/migrated';
import { TOPICS, SHEETS, CATALOGS, topicUrl, practiceUrl, type CatalogKey } from '../../src/data/catalog';

/**
 * Prüfungsfragen-Hubs (SEO-Audit 23.10.2026): Themenseiten mit den amtlichen
 * Fragen SBF Binnen/See, Basisfragen-Seite und Fragebogen im Browser, DE und EN.
 * Erklärungen nur als Anriss, Merkhilfen nur in der App.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

const lichter = TOPICS.binnen.find(t => t.key === 'lichter')!;
const seeLichter = TOPICS.see.find(t => t.key === 'lichter')!;

test.describe('Themenseiten', () => {
  test('alle Themenseiten DE und EN antworten mit allen Fragen ihres Themas', async ({ request }) => {
    for (const catalog of ['binnen', 'see'] as const) {
      for (const topic of TOPICS[catalog]) {
        for (const lang of ['de', 'en'] as const) {
          const res = await request.get(topicUrl(catalog, topic, lang));
          expect(res.status(), topicUrl(catalog, topic, lang)).toBe(200);
          const html = await res.text();
          expect(html.match(/<article class="cq[ "]/g)?.length, topicUrl(catalog, topic, lang)).toBe(topic.numbers.length);
        }
      }
    }
  });

  test('jede Themenseite und die Basisfragen verlinken passende Ratgeber, höchstens sechs Links', async ({ request }) => {
    const urls = (['binnen', 'see'] as const).flatMap(c => TOPICS[c].flatMap(t => (['de', 'en'] as const).map(l => topicUrl(c, t, l))));
    const guides = new Set<string>();
    for (const url of [...urls, '/sbf-basisfragen/', '/en/sbf-basic-questions/']) {
      const html = await (await request.get(url)).text();
      const list = html.match(/<ul class="pg-related"[^>]*>([\s\S]*?)<\/ul>/)![1];
      const hrefs = [...list.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
      expect(hrefs.length, url).toBeLessThanOrEqual(6);
      const blog = hrefs.filter(h => h.startsWith(url.startsWith('/en/') ? '/en/blog/' : '/blog/'));
      expect(blog.length, url).toBeGreaterThan(0);
      blog.forEach(h => guides.add(h));
    }
    for (const href of guides) expect((await request.get(href)).status(), href).toBe(200);
  });

  test('DE: Kopf, Fakten, Fragen mit markierter Antwort A und Anriss der Erklärung', async ({ page }) => {
    await expectMigrated(page, topicUrl('binnen', lichter, 'de'), { h1: /Lichter & Sichtzeichen/, facts: 4 });
    await page.setViewportSize({ width: 1440, height: 900 });
    const card = page.locator('#frage-120');
    await expect(card.locator('.cq-q')).toHaveText('Was bedeuten diese Lichter?');
    await expect(card.locator('.cq-a').first()).toHaveClass(/is-correct/);
    await expect(card.locator('.cq-a.is-correct')).toHaveCount(1);
    await expect(card.locator('.cq-tag')).toHaveText('Richtig');
    await expect(card.locator('.cq-figs img')).toHaveCount(1);
    await expect(card.locator('.cq-figs img')).toHaveAttribute('alt', 'Nachtbild: zwei weiße Lichter übereinander, darunter links ein grünes und rechts ein rotes Licht');
    // Erklärung: nur ein Satz; der Rest steht in der App, darauf weist ein Textlink hin (F3).
    await expect(card.locator('.cq-x-label')).toHaveText('Erklärung von BoatPass');
    expect((await card.locator('.cq-x-text').innerText()).length).toBeLessThanOrEqual(202);
    await expect(page.locator('.cq-blur')).toHaveCount(0);
    // Kein App-Link unter jeder Frage; die Karte alle paar Fragen reicht (Audit 2, U13).
    await expect(page.locator('.cq-unlock')).toHaveCount(0);
    expect(await page.locator('.cq-app').count()).toBeGreaterThanOrEqual(1);
    // Hauptweg ist der Selbsttest auf der Seite, der Store der zweite (F1).
    await expect(page.locator('.pg-actions .h-btn')).toHaveText('Selbst testen');
    await expect(page.locator('.pg-actions .h-btn')).toHaveAttribute('href', '#fragen');
    await expect(page.locator('.pg-actions .h-btn2')).toHaveAttribute('href', '/app/');
    // Themennavigation: alle Themen, aktuelle Seite markiert, Basisfragen und Fragebogen verlinkt.
    const nav = page.locator('.pg-aside .cq-topics');
    await expect(nav.locator('a')).toHaveCount(TOPICS.binnen.length + 2);
    await expect(nav.locator('a[aria-current="page"]')).toContainText('Lichter & Sichtzeichen');
    await expect(nav.locator(`a[href="${CATALOGS.basis.hub.de}"]`)).toHaveCount(1);
    await expect(nav.locator(`a[href="${practiceUrl('binnen', 'de')}"]`)).toHaveCount(1);
  });

  test('Quellen und Stand, Schema, hreflang', async ({ page }) => {
    await page.goto(topicUrl('binnen', lichter, 'de'));
    const sources = page.locator('#quellen');
    await expect(sources.locator('h2')).toHaveText('Quellen und Stand');
    await expect(sources.locator('a[href*="elwis.de/DE/Sportschifffahrt/Sportbootfuehrerscheine/Fragenkatalog-Binnen/Fragenkatalog-Binnen-node.html"]')).toHaveCount(1);
    await expect(sources).toContainText('gültig seit 01.08.2023');
    await expect(sources).toContainText('Antwort a immer die richtige');
    await expect(sources).toContainText('teilweise von BoatPass nachgezeichnet');
    await expect(sources).toContainText('© BoatPass');
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemas.some(s => s.includes('"BreadcrumbList"'))).toBe(true);
    expect(schemas.some(s => /"FAQPage"|"Quiz"/.test(s))).toBe(false);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `https://boatpass.de${topicUrl('binnen', lichter, 'en')}`);
  });

  test('keine vollständigen Erklärungen und keine Merkhilfen im HTML', async ({ request }) => {
    const html = await (await request.get(topicUrl('binnen', lichter, 'de'))).text();
    // Zweiter Satz der App-Erklärung und die Merkhilfe zu Frage 120 stehen nur in der App.
    expect(html).toContain('zusätzlich zum vorderen Topplicht ein zweites Topplicht auf dem Achterschiff.');
    expect(html).not.toContain('Das hintere Licht steht höher als das vordere');
    expect(html).not.toContain('zweites, höheres Topplicht achtern');
    const data = await (await request.get('/catalog-data/binnen-de.json')).text();
    expect(data).not.toContain('Das hintere Licht steht höher als das vordere');
  });

  test('Selbst testen: Antworten gemischt, falsche Wahl rot, richtige grün', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(topicUrl('binnen', lichter, 'de'));
    const card = page.locator('#frage-120');
    await expect(card.locator('.cq-tag')).toBeVisible();
    const test = page.locator('[data-cq-mode="test"]');
    await test.click();
    await expect(test).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-cq-mode="read"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(card.locator('.cq-tag')).toBeHidden();
    await expect(card.locator('.cq-x')).toBeHidden();
    // Echte Knöpfe in einer echten Liste; der Fokus bleibt auf der Wahl (Audit 2, Z1; Audit 3, X1).
    await expect(card.locator('.cq-answers > li > button.cq-pick')).toHaveCount(4);
    const wrong = card.locator('.cq-a:not([data-correct]) .cq-pick').first();
    await wrong.focus();
    await page.keyboard.press('Enter');
    await expect(wrong).toBeFocused();
    await expect(wrong).toHaveAttribute('aria-disabled', 'true');
    await expect(wrong).toContainText('Deine Antwort');
    await expect(page.locator('[data-cq-progress-text]')).toContainText('0 richtig, 1 falsch');
    await expect(card.locator('.cq-a.is-chosen-wrong')).toHaveCount(1);
    await expect(card.locator('.cq-verdict')).toHaveText(/Leider falsch/);
    await expect(card.locator('.cq-tag', { hasText: 'Richtig' })).toBeVisible();
    await expect(card.locator('.cq-x')).toBeVisible();
    // Zurück in die Leseansicht: Reihenfolge wieder amtlich, A richtig.
    await page.locator('[data-cq-mode="read"]').click();
    await expect(card.locator('.cq-a').first().locator('.cq-key')).toHaveText('A');
    await expect(card.locator('.cq-a.is-chosen-wrong')).toHaveCount(0);
  });

  test('EN parity: inoffizielle Übersetzung gekennzeichnet', async ({ page }) => {
    await expectMigrated(page, topicUrl('see', seeLichter, 'en'), { h1: /Lights & shapes/, facts: 4 });
    const card = page.locator('#question-91');
    await expect(card.locator('.cq-tag')).toHaveText('Correct');
    await expect(page.locator('#sources')).toContainText('unofficial translation');
    await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveAttribute('href', `https://boatpass.de${topicUrl('see', seeLichter, 'de')}`);
  });
});

test.describe('Basisfragen', () => {
  for (const lang of ['de', 'en'] as const) {
    test(`${lang}: alle 72 Fragen in fünf Abschnitten`, async ({ page }) => {
      await expectMigrated(page, CATALOGS.basis.hub[lang], { h1: lang === 'de' ? /Basisfragen/ : /basic questions/, facts: 4 });
      await expect(page.locator('article.cq')).toHaveCount(72);
      for (const t of TOPICS.basis) {
        await expect(page.locator(`[id="${t.slug[lang]}"] h2`)).toHaveText(t.title[lang]);
      }
      await expect(page.locator(`main a[href="${CATALOGS.binnen.hub[lang]}"]`).first()).toBeVisible();
      await expect(page.locator(`main a[href="${CATALOGS.see.hub[lang]}"]`).first()).toBeVisible();
    });
  }
});

test.describe('Übersichtsseiten', () => {
  const hubs: [CatalogKey & ('binnen' | 'see'), 'de' | 'en', string][] = [
    ['binnen', 'de', '#themen'], ['see', 'de', '#themen'], ['binnen', 'en', '#topics'], ['see', 'en', '#topics'],
  ];
  for (const [catalog, lang, id] of hubs) {
    test(`${catalog} ${lang}: Themenblock statt App-Kategorien, Herausgeber Bundesverkehrsministerium`, async ({ page }) => {
      await page.goto(CATALOGS[catalog].hub[lang]);
      const block = page.locator(id);
      await expect(block.locator('a.cq-hub-row')).toHaveCount(TOPICS[catalog].length + 1);
      await expect(block.locator(`a[href="${practiceUrl(catalog, lang)}"]`)).toBeVisible();
      for (const t of TOPICS[catalog]) {
        await expect(block.locator(`a[href="${topicUrl(catalog, t, lang)}"]`)).toHaveCount(1);
      }
      const main = await page.locator('main').innerText();
      expect(main).not.toMatch(/DSV|DMYV/);
      expect(main).toMatch(/Bundesverkehrsministerium|Federal Ministry of Transport/);
      await expect(page.getByRole('heading', { name: /Lernen nach Kategorie|Learn by category/ })).toHaveCount(0);
    });
  }
});

test.describe('Fragebogen', () => {
  test('DE Binnen: amtlicher Bogen 1 mit allen richtigen Antworten ist bestanden', async ({ page }) => {
    await expectMigrated(page, practiceUrl('binnen', 'de'), { h1: /SBF Binnen Fragebogen/, facts: 5, cta: false });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator('[data-pt-setup] input[value=\"1\"]').check();
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    const qs = page.locator('fieldset.pt-q');
    await expect(qs).toHaveCount(30);
    const nums = (await qs.evaluateAll(els => els.map(e => Number((e as HTMLElement).dataset.n))));
    expect(nums).toEqual([...SHEETS.binnenMotor[0]].sort((a, b) => a - b));
    await expect(page.locator('[data-pt-count]')).toHaveText('0 von 30 beantwortet');
    // Auf die Antwort tippen wie ein Mensch: Das 1-px-Radiofeld kann unter der klebenden Leiste liegen.
    for (const n of nums) await page.locator(`label.pt-opt:has(input[name="q${n}"][value="0"])`).click();
    await expect(page.locator('[data-pt-count]')).toHaveText('30 von 30 beantwortet');
    await page.locator('.pt-submit').click();
    const result = page.locator('[data-pt-result]');
    await expect(result).toBeVisible();
    await expect(result.locator('[data-pt-verdict]')).toHaveText('Bestanden');
    await expect(result).toContainText('Basisfragen: 7 von 7 richtig (nötig: 5)');
    await expect(result).toContainText('Spezifische Fragen Binnen: 23 von 23 richtig (nötig: 18)');
    await expect(page.locator('.cq-more')).toHaveCount(0);
  });

  test('DE Binnen: mit Ergänzungsbogen Segeln 37 Fragen, falsche Antworten verlinken die Frage', async ({ page }) => {
    await page.goto(practiceUrl('binnen', 'de'));
    await page.locator('[data-pt-setup] input[value=\"3\"]').check();
    await page.locator('[data-pt-setup] input[name="segel"]').check();
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(37);
    await expect(page.locator('.pt-part')).toHaveText(['Basisfragen', 'Spezifische Fragen Binnen', 'Ergänzungsbogen Segeln']);
    // Offene Fragen: eigener Bogen mit Fragenübersicht statt Browser-Dialog (F5).
    page.on('dialog', () => { throw new Error('kein Browser-Dialog erwartet'); });
    await page.locator('.pt-submit').click();
    const dialog = page.locator('[data-pt-dialog]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-pt-map] button, [data-pt-map] a')).toHaveCount(37);
    await dialog.locator('[data-pt-dialog-submit]').click();
    await expect(page.locator('[data-pt-verdict]')).toHaveText('Noch nicht bestanden');
    await expect(page.locator('[data-pt-result]')).toContainText('Ergänzungsbogen Segeln: 0 von 7 richtig (nötig: 5)');
    await expect(page.locator('.cq-more a')).toHaveCount(37);
    await expect(page.locator('fieldset[data-n="6"] .cq-more a')).toHaveAttribute('href', '/sbf-basisfragen/#frage-6');
  });

  test('DE Binnen 375px: klebende Leiste mit Fortschritt, Sprung zur nächsten offenen Frage und Abgeben', async ({ page }) => {
    // Bewegungsreduktion: Sprünge scrollen dann sofort, die Positionen sind direkt messbar.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(practiceUrl('binnen', 'de'));
    await page.locator('[data-pt-setup] input[value=\"1\"]').check();
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    const qs = page.locator('fieldset.pt-q');
    await expect(qs).toHaveCount(30);
    const nums = await qs.evaluateAll(els => els.map(e => Number((e as HTMLElement).dataset.n)));

    const bar = page.locator('[data-pt-bar]');
    const meter = bar.getByRole('progressbar', { name: 'Fortschritt' });
    const next = bar.getByRole('button', { name: 'Nächste offene' });
    const handIn = bar.getByRole('button', { name: 'Abgeben' });
    await expect(bar).toBeVisible();
    await expect(meter).toHaveAttribute('aria-valuenow', '0');
    await expect(meter).toHaveAttribute('aria-valuemax', '30');
    await expect(meter).toHaveAttribute('aria-valuetext', '0 von 30 beantwortet');
    // Leiste passt bei 375 px in die Breite (höchstens zwei Zeilen plus Balken).
    const barBox = (await bar.boundingBox())!;
    expect(barBox.x + barBox.width).toBeLessThanOrEqual(375);
    expect(barBox.height).toBeLessThanOrEqual(130);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    // Sprung zur ersten offenen Frage: Fokus auf ihrer ersten Antwort, nicht unter Kopf und Leiste.
    await next.click();
    await expect(page.locator(`fieldset[data-n="${nums[0]}"] input`).first()).toBeFocused();
    for (const n of nums.slice(0, 2)) await page.locator(`input[name="q${n}"][value="0"]`).check({ force: true });
    await expect(meter).toHaveAttribute('aria-valuenow', '2');
    await next.click();
    const target = page.locator(`fieldset[data-n="${nums[2]}"]`);
    await expect(target.locator('input').first()).toBeFocused();
    await expect(target).toHaveClass(/is-target/);
    const stuck = (await bar.boundingBox())!;
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(stuck.y + stuck.height);

    // Abgeben in der Leiste nimmt denselben Weg wie unten: Rückfrage bei offenen Fragen.
    const dialog = page.locator('[data-pt-dialog]');
    await handIn.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Noch 28 Fragen offen');
    await dialog.locator('[data-pt-dialog-close]').first().click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('[data-pt-result]')).toBeHidden();

    // Alles beantwortet: Sprung-Knopf verschwindet, Abgeben bleibt und wertet aus.
    for (const n of nums.slice(2)) await page.locator(`input[name="q${n}"][value="0"]`).check({ force: true });
    await expect(meter).toHaveAttribute('aria-valuenow', '30');
    await expect(next).toBeHidden();
    await handIn.click();
    await expect(page.locator('[data-pt-verdict]')).toHaveText('Bestanden');
    await expect(bar).toBeHidden();
    await expect(page.locator('.pt-submit')).toBeHidden();
  });

  for (const lang of ['de', 'en'] as const) {
    test(`${lang}: Wertungskarte am Handy hinter dem Fragebogen, am Desktop rechts daneben`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(practiceUrl('see', lang));
      const setup = page.locator('[data-pt-setup]');
      const aside = page.locator('.pg-aside');
      await expect(setup).toBeVisible();
      expect((await setup.boundingBox())!.y).toBeLessThan((await aside.boundingBox())!.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      await page.setViewportSize({ width: 1280, height: 900 });
      const setupBox = (await setup.boundingBox())!;
      const asideBox = (await aside.boundingBox())!;
      expect(asideBox.x).toBeGreaterThan(setupBox.x + setupBox.width);
      expect(await aside.evaluate(el => getComputedStyle(el).position)).toBe('sticky');
    });
  }

  test('EN See: Leiste auf Englisch', async ({ page }) => {
    await page.goto(practiceUrl('see', 'en'));
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    const bar = page.locator('[data-pt-bar]');
    await expect(bar.getByRole('progressbar', { name: 'Progress' })).toHaveAttribute('aria-valuetext', '0 of 30 answered');
    await expect(bar.getByRole('button', { name: 'Next unanswered' })).toBeVisible();
    await expect(bar.getByRole('button', { name: 'Hand in' })).toBeVisible();
  });

  test('EN See: Zufallsbogen mit 7 Basis- und 23 spezifischen Fragen', async ({ page }) => {
    await expectMigrated(page, practiceUrl('see', 'en'), { h1: /SBF Coastal practice test/, facts: 5, cta: false });
    await page.locator('[data-pt-setup] button[type="submit"]').click();
    await expect(page.locator('fieldset.pt-q')).toHaveCount(30);
    const nums = await page.locator('fieldset.pt-q').evaluateAll(els => els.map(e => Number((e as HTMLElement).dataset.n)));
    expect(nums).toHaveLength(30);
    expect(nums.filter(n => n <= 72)).toHaveLength(7);
    expect(nums.filter(n => n > 72 && n <= 285)).toHaveLength(23);
    await expect(page.locator('.pt-part')).toHaveText(['Basic questions', 'Specific questions Coastal']);
    await expect(page.locator('#sources a[href*="Fragenverteilung-See.pdf"]')).toHaveCount(1);
  });
});

test('Sitemap: Themenseiten drin, Fragebogen-Daten nicht', async ({ request }) => {
  const index = await (await request.get('/sitemap-0.xml')).text();
  expect(index).toContain(`https://boatpass.de${topicUrl('binnen', lichter, 'de')}`);
  expect(index).toContain(`https://boatpass.de${topicUrl('see', seeLichter, 'en')}`);
  expect(index).toContain('https://boatpass.de/sbf-basisfragen/');
  expect(index).toContain(`https://boatpass.de${practiceUrl('see', 'de')}`);
  expect(index).not.toContain('catalog-data');
});
