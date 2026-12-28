import { test, expect } from '@playwright/test';
import { expectMigrated } from './helpers/migrated';
import { cities } from '../../src/data/boat-schools';

/**
 * Premium-Politur, Runde 3a (Spec docs/superpowers/specs/2026-10-21-premium-round-3-design.md):
 * Inhaltsseiten (SBF-Kosten, Prüfungsablauf, Prüfungsfragen, Schein-Finder,
 * Fahrschulen) auf Seitenkopf, Spaltenordnung und pg-Vokabular.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

test.describe('SBF-Kosten', () => {
  test('DE: Vergleich, Tabelle mit Zeilenköpfen und ärztlichem Zeugnis', async ({ page }) => {
    // Runde 5: ohne „Auf einen Blick“, jede Zahl steht nur einmal im Kopfbereich.
    await expectMigrated(page, '/sbf-kosten/', { h1: /kostet/i, facts: 0, variant: 'read' });
    const table = page.locator('.pg-table table').first();
    await expect(table).toContainText('Ärztliches Zeugnis');
    await expect(table).toContainText('30–65 €');
    await expect(page.locator('.cb-key').first()).toContainText('ärztliches Zeugnis');
    expect(await table.locator('tbody th[scope="row"]').count()).toBeGreaterThanOrEqual(3);
    await page.setViewportSize({ width: 360, height: 780 });
    // Am Handy stapeln die Zeilen: kein seitliches Wischen, Spaltenname vor dem Wert (M3).
    // Der Betrag steht ohne Spaltenname rechts neben dem Begriff (Runde 6).
    expect(await page.locator('.pg-table').first().evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const row = table.locator('tbody tr').first();
    await expect(row.locator('td.is-main')).toContainText('130,78 €');
    await expect(row.locator('td:not(.is-main) .pg-table-k')).toBeVisible();
    // Kostenwege als maßstäbliche Balken (L4)
    await expect(page.locator('.cb-bar').filter({ visible: true })).toHaveCount(2);
  });
  test('EN parity', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-costs/', { h1: /cost/i, facts: 0, variant: 'read' });
    await expect(page.locator('.pg-table table').first()).toContainText('Medical certificate');
    await expect(page.locator('.cb-key').first()).toContainText('medical certificate');
  });
  for (const [path, unit] of [['/sbf-kosten/', (v: string) => `${v} €`], ['/en/sbf-costs/', (v: string) => `€${v}`]] as const) {
    test(`Kostenrechner ${path}: rechnet, nimmt ein Angebot an, passt aufs Handy`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(path);
      const calc = page.locator('[data-cost-calculator]');
      // Wortverbinder in den Spannen entfernen, geschützte Leerzeichen angleichen.
      const total = async () => (await calc.locator('[data-cc="total"]').innerText()).replace(/\u2060/g, '').replace(/\u00a0/g, ' ');
      expect(await total()).toContain(unit('226–371'));
      await calc.locator('[value="beide"]').check();
      expect(await total()).toContain(unit('311–526'));
      // Kurs für beide Scheine: kein erfundener Preis, nur die übrigen Posten.
      await calc.locator('[value="course"]').check();
      expect(await total()).toMatch(/plus (Kurs|course)$/);
      const quote = calc.locator('#cc-quote');
      for (const value of ['1.200', '1,200', '1200,00', '1200 €', '1200,-', '1200,', '1200 Euro', 'EUR 1200', '1\'200', '1.200,00 Euro']) {
        await quote.fill(value);
        expect(await total(), value).toContain(unit('1414–1459'));
      }
      // Kurspreis und Praxispreis nicht verwechseln: das Feld leert sich beim Wechsel.
      await calc.locator('[value="app"]').check();
      await expect(quote).toHaveValue('');
      await quote.fill('abc');
      await expect(quote).toHaveAttribute('aria-invalid', 'true');
      await expect(calc.locator('[data-cc="error"]')).not.toBeEmpty();
      // SBF Binnen zusätzlich mit App: keine Praxisprüfung, also kein Angebotsfeld.
      await calc.locator('[value="ergaenzung"]').check();
      await calc.locator('[value="app"]').check();
      await expect(quote).toBeHidden();
      expect(await total()).toContain(unit('128–173'));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      expect((await calc.locator('.cc-opt').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
    });
  }
  test('Kostenrechner ohne JavaScript ausgeblendet, die Rechenbeispiele bleiben', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/sbf-kosten/');
    await expect(page.locator('[data-cost-calculator]')).toBeHidden();
    await expect(page.locator('.pg-table table').nth(1)).toContainText('130,78 €');
    await context.close();
  });
});

test.describe('Prüfungsablauf', () => {
  test('DE: Kennzahlen nur aus der Seite (keine Gebühr)', async ({ page }) => {
    await expectMigrated(page, '/sbf-pruefung-ablauf/', { h1: /Prüfung/, facts: 5 });
    const facts = page.locator('.pg-aside dl.pg-facts');
    await expect(facts).toContainText('60 Min');
    await expect(facts).toContainText('16 Jahre');
    await expect(facts).not.toContainText('130,78');
    await expect(page.locator('.pg-aside .pg-aside-price')).toContainText(/ab/);
  });
  test('EN parity', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-exam/', { h1: /exam/i, facts: 5 });
    await expect(page.locator('.pg-aside dl.pg-facts')).toContainText('60 min');
  });
});

test.describe('Prüfungsfragen', () => {
  test('Binnen DE: vier Kennzahlen aus der Seite, keine Gebühr', async ({ page }) => {
    await expectMigrated(page, '/sbf-binnen-pruefungsfragen/', { h1: /SBF Binnen Prüfungsfragen/, facts: 4 });
    const facts = page.locator('.pg-aside dl.pg-facts');
    await expect(facts).toContainText('253');
    await expect(facts).not.toContainText('130,78');
  });
  test('See DE: fünf Kennzahlen inkl. Navigationsaufgabe', async ({ page }) => {
    await expectMigrated(page, '/sbf-see-pruefungsfragen/', { h1: /SBF See Prüfungsfragen/, facts: 5 });
    const facts = page.locator('.pg-aside dl.pg-facts');
    await expect(facts).toContainText('285');
    await expect(facts).toContainText('9 Fragen');
  });
  test('Inland EN', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-inland-exam-questions/', { h1: /SBF Inland exam questions/, facts: 4 });
    await expect(page.locator('.pg-aside dl.pg-facts')).toContainText('253');
  });
  test('Coastal EN', async ({ page }) => {
    await expectMigrated(page, '/en/sbf-coastal-exam-questions/', { h1: /SBF Coastal exam questions/, facts: 5 });
    await expect(page.locator('.pg-aside dl.pg-facts')).toContainText('9 questions');
  });
});

test.describe('Schnelltest auf den Übersichten', () => {
  const hubs = [
    { path: '/sbf-binnen-pruefungsfragen/', id: '#testen', count: (n: number) => `Frage ${n} von 5`, score: '4 von 5 richtig', sheet: '/sbf-binnen-pruefungsfragen/fragebogen/' },
    { path: '/sbf-see-pruefungsfragen/', id: '#testen', count: (n: number) => `Frage ${n} von 5`, score: '4 von 5 richtig', sheet: '/sbf-see-pruefungsfragen/fragebogen/' },
    { path: '/en/sbf-inland-exam-questions/', id: '#try', count: (n: number) => `Question ${n} of 5`, score: '4 of 5 correct', sheet: '/en/sbf-inland-exam-questions/practice-test/' },
    { path: '/en/sbf-coastal-exam-questions/', id: '#try', count: (n: number) => `Question ${n} of 5`, score: '4 of 5 correct', sheet: '/en/sbf-coastal-exam-questions/practice-test/' },
  ];
  for (const h of hubs) {
    test(`${h.path}: fünf Fragen nacheinander, Lösung erst nach der Antwort, Ergebnis`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(h.path);
      const box = page.locator(h.id);
      const card = box.locator('.cq:visible');
      await expect(box.locator('.cq')).toHaveCount(5);
      for (let i = 1; i <= 5; i++) {
        await expect(card).toHaveCount(1);
        await expect(box.locator('.hqt-count')).toHaveText(h.count(i));
        await expect(card.locator('.cq-x')).toBeHidden();
        await expect(card.locator('.cq-tag')).toBeHidden();
        // Die erste Frage falsch, der Rest richtig.
        await card.locator(i === 1 ? '.cq-a:not([data-correct]) .cq-pick' : '.cq-a[data-correct] .cq-pick').first().click();
        await expect(card.locator('.cq-verdict')).toHaveAttribute('data-state', i === 1 ? 'wrong' : 'right');
        await expect(card.locator('.cq-x')).toBeVisible();
        await card.locator('.cq-next').click();
      }
      const end = box.locator('[data-hqt-end]');
      await expect(end).toBeFocused();
      await expect(end).toBeInViewport();
      await expect(end.locator('h3')).toHaveText(h.score);
      await expect(end.locator(`a[href="${h.sheet}"]`)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    });
  }
  test('ohne JavaScript: alle fünf Fragen mit markierter Lösung', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/sbf-binnen-pruefungsfragen/');
    await expect(page.locator('#testen .cq:visible')).toHaveCount(5);
    await expect(page.locator('#testen .cq-tag:visible')).toHaveCount(5);
    await expect(page.locator('#testen .hqt-count')).toBeHidden();
    await context.close();
  });
});

test.describe('Navigationsaufgaben-Hub', () => {
  // SEO-Audit 23.10.2026, Content-Lücke 3: Einstieg für „SBF See Navigationsaufgabe / Kartenaufgabe“.
  const hubs = [
    { path: '/sbf-see-navigationsaufgaben/', alt: '/en/sbf-coastal-navigation-tasks/', altLang: 'en', h1: /Navigations/, pass: '7 von 9', blog: '/blog/sbf-see-navigationsaufgaben-erklaert/', parent: '/sbf-see/' },
    { path: '/en/sbf-coastal-navigation-tasks/', alt: '/sbf-see-navigationsaufgaben/', altLang: 'de', h1: /navigation task/i, pass: '7 of 9', blog: '/en/blog/sbf-coastal-navigation-tasks-explained/', parent: '/en/sbf-coastal/' },
  ];
  for (const h of hubs) {
    test(`${h.path}: Kennzahlen, sechs Aufgabentypen mit Schritten, Quellen, Gegenstück`, async ({ page }) => {
      await expectMigrated(page, h.path, { h1: h.h1, facts: 5 });
      const facts = page.locator('.pg-aside dl.pg-facts');
      await expect(facts).toContainText('15');
      await expect(facts).toContainText(h.pass);
      await expect(facts).toContainText('D49');
      // Sechs Aufgabentypen, jeder mit nummerierten Schritten.
      await expect(page.locator('.pg-section[id] ol.pg-steps')).toHaveCount(7);
      await expect(page.locator('main h3.pg-h2')).toHaveCount(6);
      // Primärquellen und interne Verlinkung.
      await expect(page.locator('main a[href*="elwis.de"]')).toHaveCount(4);
      // Übersicht aller 15 amtlichen Aufgaben.
      await expect(page.locator('#aufgaben tbody tr, #tasks tbody tr')).toHaveCount(15);
      await expect(page.locator('main a[href="https://www.gesetze-im-internet.de/spfv/anlage_3.html"]')).toHaveCount(1);
      await expect(page.locator(`main a[href="${h.blog}"]`).first()).toBeVisible();
      await expect(page.locator(`main a[href="${h.parent}"]`).first()).toBeVisible();
      await expect(page.locator(`link[rel="alternate"][hreflang="${h.altLang}"][href="https://boatpass.de${h.alt}"]`)).toHaveCount(1);
      const types = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(types.join(' ')).toContain('"FAQPage"');
      expect(types.join(' ')).toContain('"HowTo"');
    });
  }
  test('Einstiege verlinken auf den Hub (DE und EN)', async ({ page }) => {
    for (const [from, to] of [
      ['/sbf-see/', '/sbf-see-navigationsaufgaben/'],
      ['/sbf-see-pruefungsfragen/', '/sbf-see-navigationsaufgaben/'],
      ['/sbf-see-app/', '/sbf-see-navigationsaufgaben/'],
      ['/blog/sbf-see-navigationsaufgaben-erklaert/', '/sbf-see-navigationsaufgaben/'],
      ['/en/sbf-coastal/', '/en/sbf-coastal-navigation-tasks/'],
      ['/en/sbf-coastal-exam-questions/', '/en/sbf-coastal-navigation-tasks/'],
      ['/en/sbf-coastal-app/', '/en/sbf-coastal-navigation-tasks/'],
      ['/en/blog/sbf-coastal-navigation-tasks-explained/', '/en/sbf-coastal-navigation-tasks/'],
    ]) {
      await page.goto(from);
      await expect(page.locator(`main a[href="${to}"]`).first(), from).toBeAttached();
    }
  });
});

test.describe('Schein-Finder', () => {
  // Seit dem UX-Audit 2026-11-28 nutzt der Finder die breite Spalte: Am Desktop steht
  // neben der Finder-Karte eine Begleitspalte („So entscheidet der Finder“) statt einer
  // leeren rechten Hälfte. Lesebreite bleibt geschützt: Karte und Abschnitte darunter
  // (Tabelle, FAQ, Links) bleiben ≤ 760 px wie zuvor in der schmalen Variante.
  test('DE: Finder mit Begleitspalte am Desktop, Lesebreite 760 px, Konfigurator bedienbar bis zum Ergebnis, Tabelle mit Zeilenköpfen', async ({ page }) => {
    await expectMigrated(page, '/tools/welcher-bootsfuehrerschein/', { h1: /Bootsführerschein/, facts: 0, cta: false, variant: 'wide' });
    await page.setViewportSize({ width: 1440, height: 900 });
    const card = (await page.locator('.cfg-stage #cfg').boundingBox())!;
    const guide = page.locator('.cfg-stage .cfg-guide');
    await expect(guide).toBeVisible();
    await expect(guide.locator('ol > li')).toHaveCount(3);
    const side = (await guide.boundingBox())!;
    expect(card.width).toBeLessThanOrEqual(760);
    expect(card.width).toBeGreaterThan(600);
    expect(side.x).toBeGreaterThanOrEqual(card.x + card.width);
    expect(Math.abs(side.y - card.y)).toBeLessThanOrEqual(1);
    for (const sec of await page.locator('.pg-main > .pg-section').all()) {
      expect((await sec.boundingBox())!.width).toBeLessThanOrEqual(760);
    }
    // Der Link der Begleitspalte führt zur Tabelle.
    await expect(guide.locator('a[href="#entscheidungshilfe"]')).toHaveCount(1);
    await expect(page.locator('section#entscheidungshilfe .pg-table')).toHaveCount(1);
    await expect(page.locator('#cfg .cfg-opt').first()).toBeVisible();
    // Durchklicken wie in conversion-journeys; danach darf das Ergebnis weder Pfeile noch Inline-Farben tragen.
    await page.locator('.cfg-opt', { hasText: 'Küste (Nord- & Ostsee)' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Ja, küstennah' }).click();
    await expect(page.locator('#cfg-result')).toBeVisible();
    expect(await page.locator('main').innerText()).not.toMatch(/[→▶▼←💡]/);
    await expect(page.locator('#cfg-result [style*="#1A1F36"], #cfg-result [style*="#3366FF"], #cfg-result [style*="linear-gradient"]')).toHaveCount(0);
    expect(await page.locator('.pg-table table tbody th[scope="row"]').count()).toBeGreaterThanOrEqual(4);
  });
  test('EN parity', async ({ page }) => {
    await expectMigrated(page, '/en/tools/which-boating-license/', { h1: /licen/i, facts: 0, cta: false, variant: 'wide' });
    await expect(page.locator('#cfg .cfg-opt').first()).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 900 });
    const guide = page.locator('.cfg-stage .cfg-guide');
    await expect(guide).toBeVisible();
    await expect(guide.locator('ol > li')).toHaveCount(3);
    await expect(guide.locator('a[href="#decision-guide"]')).toHaveCount(1);
    await expect(page.locator('section#decision-guide .pg-table')).toHaveCount(1);
  });
  test('Mobil (375 px): Finder zuerst, keine Begleitspalte, Ergebnis ersetzt die Karte', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/tools/welcher-bootsfuehrerschein/');
    await expect(page.locator('.cfg-guide')).toBeHidden();
    await expect(page.locator('#cfg .cfg-opt').first()).toBeVisible();
    await page.locator('.cfg-opt', { hasText: 'Binnengewässer' }).click();
    await page.locator('.cfg-opt', { hasText: 'Verbrenner über 15 PS' }).click();
    await page.locator('.cfg-opt', { hasText: 'Nein' }).click();
    await expect(page.locator('#cfg-result')).toBeVisible();
    await expect(page.locator('#cfg')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('Fahrschulen', () => {
  const berlin = cities.find(c => c.slug === 'berlin')!;   // inland
  const hamburg = cities.find(c => c.slug === 'hamburg')!; // both

  test('Übersicht DE: breite Spalte, Info-Kasten mit Icon, Städte als zwei Listen nach Revier', async ({ page }) => {
    await expectMigrated(page, '/bootsfahrschulen/', { h1: /Bootsfahrschule/, facts: 0, cta: false });
    await expect(page.locator('.pg-lrows')).toHaveCount(2);
    await expect(page.locator('.pg-lrows a')).toHaveCount(cities.length);
    await expect(page.locator('.pg-answer--icon .pg-row-icon svg')).toHaveCount(1);
  });
  test('Übersicht EN parity', async ({ page }) => {
    await expectMigrated(page, '/en/boat-schools/', { h1: /Boat Schools/, facts: 0, cta: false });
    await expect(page.locator('.pg-lrows')).toHaveCount(2);
    await expect(page.locator('.pg-lrows a')).toHaveCount(cities.length);
    await expect(page.locator('.pg-answer--icon .pg-row-icon svg')).toHaveCount(1);
  });
  test('Berlin (Binnen): Kennzahlen aus den Stadtdaten, Schulkarten, Karten-Banner', async ({ page }) => {
    await expectMigrated(page, `/bootsfahrschulen/${berlin.slug}/`, { h1: /Berlin/, facts: 4 });
    const facts = page.locator('.pg-aside dl.pg-facts');
    await expect(facts).toContainText(berlin.state);
    await expect(facts).toContainText('SBF Binnen');
    await expect(facts).not.toContainText('SBF See');
    await expect(facts).toContainText(`${berlin.schools.length}`);
    await expect(page.locator('.pg-aside .pg-aside-price')).toContainText(/ab/);
    await expect(page.locator('.pg-school')).toHaveCount(berlin.schools.length);
    await expect(page.locator('.pg-school-tags li')).toHaveCount(berlin.schools.reduce((n, s) => n + s.licenses.length, 0));
    await expect(page.locator('a.pg-banner[href*="google"]')).toHaveCount(1);
    // Fahrschulen zuerst, der Kopf führt hin (Audit 2, U10). Danach „Gewässer“ mit Schein-Link
    // (ohne die doppelten Info-Karten), zwei Kennzahlen zur Prüfung, ohne App-Liste (Runde 5).
    await expect(page.locator('.pg-section').first()).toHaveAttribute('id', 'fahrschulen');
    await expect(page.locator('.pg-actions a[href="#fahrschulen"]')).toBeVisible();
    const waterways = page.locator('.pg-section').nth(1);
    await expect(waterways.locator('.pg-card')).toHaveCount(0);
    await expect(waterways.locator('ul.pg-related li')).toHaveCount(1);
    await expect(page.locator('.pg-kpi')).toHaveCount(2);
    await expect(page.locator('.pg-kpi').first()).toContainText('130,78');
    await expect(page.locator('.pg-kpi--accent')).toContainText(/ab 9,99/);
    await expect(page.locator('.pg-rows .pg-row')).toHaveCount(0);
    await expect(page.locator('.pg-city-cta')).toHaveCount(1);
    // Schulkarten-Links bleiben 44 px hohe Tap-Flächen (WCAG 2.5.5, frühere Korrektur).
    const link = (await page.locator('.pg-school-link').first().boundingBox())!;
    expect(link.height).toBeGreaterThanOrEqual(44);
  });
  test('Hamburg (beides): Schein-Paar nennt beide Scheine', async ({ page }) => {
    await expectMigrated(page, `/bootsfahrschulen/${hamburg.slug}/`, { h1: /Hamburg/, facts: 4 });
    await expect(page.locator('.pg-aside dl.pg-facts')).toContainText('SBF Binnen & SBF See');
    await expect(page.locator('.pg-school')).toHaveCount(hamburg.schools.length);
  });
  test('Stadt EN parity', async ({ page }) => {
    await expectMigrated(page, `/en/boat-schools/${hamburg.slug}/`, { h1: /Hamburg/, facts: 4 });
    const facts = page.locator('.pg-aside dl.pg-facts');
    await expect(facts).toContainText('SBF Inland');
    await expect(facts).toContainText('SBF Coastal');
    await expect(page.locator('.pg-aside .pg-aside-price')).toContainText(/from/);
    await expect(page.locator('.pg-school')).toHaveCount(hamburg.schools.length);
    await expect(page.locator('a.pg-banner[href*="google"]')).toHaveCount(1);
    // Abschnittsstruktur wie DE: Fahrschulen zuerst, dann Gewässer mit Schein-Links (Hamburg: beide Scheine),
    // zwei Kennzahlen (Kombi-Gebühr, „from €9.99“), ohne App-Liste.
    await expect(page.locator('.pg-section').first()).toHaveAttribute('id', 'schools');
    const waterways = page.locator('.pg-section').nth(1);
    await expect(waterways.locator('.pg-card')).toHaveCount(0);
    await expect(waterways.locator('ul.pg-related li')).toHaveCount(2);
    await expect(page.locator('.pg-kpi')).toHaveCount(2);
    await expect(page.locator('.pg-kpi').first()).toContainText('178.61');
    await expect(page.locator('.pg-kpi--accent')).toContainText(/from €9\.99/);
    await expect(page.locator('.pg-rows .pg-row')).toHaveCount(0);
    await expect(page.locator('.pg-city-cta')).toHaveCount(1);
  });
});
