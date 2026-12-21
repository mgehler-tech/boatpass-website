import { test, expect } from '@playwright/test';

/**
 * Audit 2 und 3 (2026-11-30): je ein Test für die Funde, die ohne Test leicht
 * wieder zurückkommen. IDs wie in den Fundlisten.
 */

test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io|formspree\.io/, r => r.abort());
  await page.addInitScript(() => {
    const w = window as unknown as { __ev: string[]; plausible: (e: string) => void };
    w.__ev = [];
    w.plausible = (e: string) => { w.__ev.push(e); };
  });
});
const events = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __ev: string[] }).__ev);

test.describe('Tablet hoch', () => {
  for (const width of [768, 820]) {
    test(`Vergleich und Startseite laufen bei ${width}px nicht über (R2)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1100 });
      for (const path of ['/sbf-app/', '/en/sbf-app/', '/', '/sbf-kosten/', '/sbf-see/']) {
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
      }
    });
  }
});

test.describe('Fragebogen', () => {
  const PATH = '/sbf-binnen-pruefungsfragen/fragebogen/';
  const start = async (page: import('@playwright/test').Page) => {
    await page.goto(PATH);
    await page.getByRole('radio', { name: 'Amtlicher Fragebogen 1', exact: true }).check();
    await page.locator('.pt-start').click();
    await expect(page.locator('.pt-q')).toHaveCount(30);
  };
  const tick = (page: import('@playwright/test').Page, wrong: number[]) => page.evaluate((w) => {
    document.querySelectorAll('.pt-q').forEach((f, i) => (f.querySelector(`input[value="${w.includes(i) ? 1 : 0}"]`) as HTMLInputElement).click());
  }, wrong);

  test('Neuladen kostet keine Antworten, Restzeit statt Stoppuhr (U1, U2, X1, K6)', async ({ page }) => {
    await start(page);
    await expect(page.locator('[data-pt-title]')).toBeFocused();
    await expect(page.locator('[data-pt-time]')).toContainText(/noch \d\d:\d\d min/);
    expect(await events(page)).toContain('paper_start');
    for (const i of [0, 1, 2]) await page.locator('.pt-q').nth(i).locator('.pt-opt').first().click();
    await page.reload();
    await expect(page.locator('[data-pt-resume-text]')).toHaveText('Amtlicher Fragebogen 1: 3 von 30 beantwortet');
    await page.locator('[data-pt-resume-go]').click();
    await expect(page.locator('[data-pt-count]')).toHaveText('3 von 30 beantwortet');
  });

  test('Verwerfen fragt nach (U4)', async ({ page }) => {
    await start(page);
    await page.locator('.pt-q').first().locator('.pt-opt').first().click();
    await page.locator('[data-pt-overview]').click();
    await page.locator('[data-pt-dialog-abort]').click();
    await expect(page.locator('[data-pt-confirm-text]')).toContainText('geht dabei verloren');
    await page.locator('[data-pt-confirm-back]').click();
    await expect(page.locator('[data-pt-count]')).toHaveText('1 von 30 beantwortet');
  });

  test('Ergebnis: Nummernraster, nur falsche, wiederholen, Lösung als Text (U3, X2)', async ({ page }) => {
    await start(page);
    await tick(page, [1, 5]);
    await page.locator('[data-pt-bar-submit]').click();
    await expect(page.locator('[data-pt-verdict]')).toHaveText('Bestanden');
    expect(await events(page)).toContain('paper_submit');
    await expect(page.locator('[data-pt-result-map] button')).toHaveCount(30);
    await expect(page.locator('[data-pt-result-map] button').nth(1)).toHaveAttribute('aria-label', 'Frage 2, falsch');
    const wrong = page.locator('.pt-q').nth(1);
    await expect(wrong.locator('.is-chosen-wrong')).toContainText('Deine Antwort, falsch');
    await expect(wrong.locator('.is-correct')).toContainText('Richtige Antwort');
    await page.locator('[data-pt-only-wrong]').click();
    await expect(page.locator('.pt-q:visible')).toHaveCount(2);
    await page.locator('[data-pt-repeat]').click();
    await expect(page.locator('.pt-q:visible')).toHaveCount(30);
    await expect(page.locator('[data-pt-count]')).toHaveText('0 von 30 beantwortet');
  });

  test('Zufallsbogen und 15 Kacheln: groß genug zum Tippen, der Knopf nennt die Auswahl', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(PATH);
    await expect(page.locator('.pt-sheet-grid input[type="radio"]')).toHaveCount(15);
    const tile = (await page.locator('.pt-sheet-grid .pt-sheet').first().boundingBox())!;
    expect(Math.min(tile.width, tile.height)).toBeGreaterThanOrEqual(44);
    await expect(page.locator('.pt-start')).toHaveText('Zufallsbogen starten');
    await page.getByRole('radio', { name: 'Amtlicher Fragebogen 7', exact: true }).check();
    await expect(page.locator('.pt-start')).toHaveText('Fragebogen 7 starten');
    // Eine Optionsgruppe: Pfeiltasten wechseln den Bogen.
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.pt-start')).toHaveText('Fragebogen 8 starten');
  });
});

test.describe('Suche und Kontakt', () => {
  test('FAQ findet Preise mit normalem Leerzeichen (D1)', async ({ page }) => {
    await page.goto('/faq/');
    await page.locator('#faq-q').fill('9,99 €');
    await expect(page.locator('[data-faq-section] details:visible').first()).toBeVisible();
    await expect(page.locator('[data-faq-count]')).toContainText(/\d+ Treffer/);
  });

  test('Kontakt: Meldung steht im Bild und hat den Fokus (R1)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.route(/formspree\.io/, r => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
    await page.goto('/kontakt/');
    const form = page.locator('form[data-contact]');
    await form.locator('input[type="email"]').fill('test@example.com');
    for (const f of await form.locator('input[type="text"]:visible').all()) await f.fill('Test');
    await form.locator('textarea').fill('Das ist eine Testnachricht.');
    for (const sel of await form.locator('select').all()) await sel.selectOption({ index: 1 });
    await form.locator('button[type="submit"]').click();
    const error = page.locator('.pg-notice:visible').first();
    await expect(error).toBeVisible();
    await expect(error).toBeFocused();
    await expect(error).toBeInViewport();
  });
});

test.describe('Messung', () => {
  test('Store-Badges im Footer haben eine eigene Position, Textlinks dorthin gibt es nicht mehr (K3)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.footer-store [data-cta-position="footer"] a[data-store]')).toHaveCount(2);
    await expect(page.locator('.footer-links a[data-store]')).toHaveCount(0);
  });

  test('Selbsttest meldet den Start einmal (K6)', async ({ page }) => {
    await page.goto('/sbf-see-pruefungsfragen/wetter/');
    await page.locator('[data-cq-mode="test"]').click();
    for (const i of [0, 1]) await page.locator('[data-q]').nth(i).locator('.cq-pick').first().click();
    expect((await events(page)).filter(e => e === 'selftest_start')).toHaveLength(1);
  });
});

test.describe('Zugänglichkeit', () => {
  test('Artikeltabellen sind benannt und per Tastatur erreichbar, keine leeren Kopfzellen (X4, X6)', async ({ page }) => {
    for (const path of ['/blog/sbf-binnen-vs-see/', '/en/blog/sbf-inland-vs-coastal/']) {
      await page.goto(path);
      const box = page.locator('.article-body .ar-table').first();
      await expect(box).toHaveAttribute('tabindex', '0');
      await expect(box).toHaveAttribute('aria-label', /Tabelle|Table/);
      await expect(page.locator('.article-body th:empty')).toHaveCount(0);
    }
  });

  test('Checklisten ohne namenlose Formularfelder (X5)', async ({ page }) => {
    for (const path of ['/blog/sportbootfuehrerschein-voraussetzungen/', '/en/blog/boating-license-requirements/']) {
      await page.goto(path);
      await expect(page.locator('.article-body input')).toHaveCount(0);
    }
  });

  test('Deutsche Fachwörter sind auf Englisch als Deutsch markiert (X10)', async ({ page }) => {
    await page.goto('/en/sbf-exam/');
    expect(await page.locator('main span[lang="de"]').count()).toBeGreaterThan(0);
  });

  test('Menü offen, dann Drehen ins Querformat: Seite bleibt bedienbar (J2)', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.goto('/sbf-binnen/');
    await page.locator('#mobile-menu-btn').click();
    await page.setViewportSize({ width: 1180, height: 820 });
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
    await expect(page.locator('#mobile-menu')).not.toHaveClass(/open/);
  });

  test('Führerscheine: Menü öffnet per Pfeilknopf (X9)', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.goto('/');
    await expect(page.locator('#licenses-trigger')).not.toHaveAttribute('aria-haspopup');
    await page.locator('#licenses-toggle').click();
    await expect(page.locator('#licenses-menu')).toBeVisible();
    await expect(page.locator('#licenses-toggle')).toHaveAttribute('aria-expanded', 'true');
  });
});

test.describe('Inhalt', () => {
  test('Englische Startseite zeigt dieselben Bewertungen, als Übersetzung gekennzeichnet (W3)', async ({ page }) => {
    await page.goto('/');
    const n = await page.locator('.hr-card, .hr-lead').count();
    await page.goto('/en/');
    await expect(page.locator('.hr-card, .hr-lead')).toHaveCount(n);
    await expect(page.locator('.hr')).toContainText('translated from German');
  });

  test('Scheinseiten verlinken jedes Thema und den Fragebogen (U11)', async ({ page }) => {
    for (const [path, min] of [['/sbf-binnen/', 8], ['/sbf-see/', 11], ['/en/sbf-inland/', 8], ['/en/sbf-coastal/', 11]] as const) {
      await page.goto(path);
      expect(await page.locator('.lt-rows a').count(), path).toBeGreaterThanOrEqual(min);
      await expect(page.locator('.lt-links a')).toHaveCount(2);
    }
  });

  test('Seezeichen-Artikel zeigt die amtlichen Zeichnungen mit Link zur Frage (D3)', async ({ page }) => {
    for (const path of ['/blog/seezeichen-lateralsystem/', '/en/blog/sea-marks-lateral-system-explained/']) {
      await page.goto(path);
      await expect(page.locator('.ar-sign')).toHaveCount(9);
      await expect(page.locator('.ar-sign figcaption a')).toHaveCount(9);
      const href = (await page.locator('.ar-sign figcaption a').first().getAttribute('href'))!;
      await page.goto(href);
      await expect(page.locator(href.slice(href.indexOf('#')))).toBeVisible();
    }
  });
});

test('Store-Links bleiben mit Kampagne gültig, auch der englische App-Store-Link mit ?l=en-GB (K2)', async ({ page }) => {
  await page.route(/apps\.apple\.com|play\.google\.com/, r => r.abort());
  // Apple-Kampagnen sind erst mit Anbieter-Token aktiv; der Test setzt einen ein.
  await page.route(u => u.hostname === 'localhost' && ['/', '/en/'].includes(u.pathname), async r => {
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace(/appleToken = "[^"]*"/, 'appleToken = "123456"') });
  });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    for (const store of ['ios', 'play'] as const) {
      const link = page.locator(`.footer-store a[data-store="${store}"]`);
      // Der Klick ergänzt die Kampagne; die Navigation selbst wird unterbunden.
      const href = await link.evaluate((a: HTMLAnchorElement) => {
        a.addEventListener('click', e => e.preventDefault());
        a.click();
        return a.href;
      });
      expect(href.split('?').length, href).toBeLessThanOrEqual(2);
      const url = new URL(href);
      if (store === 'play') expect(url.searchParams.get('referrer')).toBe(`utm_source=website&utm_medium=${path === '/' ? 'de' : 'en'}&utm_campaign=web_footer`);
      else {
        expect(url.searchParams.get('pt')).toBe('123456');
        expect(url.searchParams.get('l')).toBe(path === '/en/' ? 'en-GB' : null);
      }
    }
  }
});
