import { test, expect, type Page } from '@playwright/test';

// Funde aus dem dritten Bug-Bericht vom 28.12.2026.
test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

/** Rückkehr aus dem Seitenspeicher; Chromium startet in Playwright ohne ihn. */
const back = (page: Page) => page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));

const CHECKLISTS = [
  '/blog/boot-einwintern-checkliste-winterlager/', '/en/blog/winterizing-a-boat-checklist-for-winter-storage/',
  '/blog/boot-startklar-machen-fruehjahr-checkliste-saisonstart/', '/en/blog/getting-your-boat-ready-spring-checklist-season-start/',
];

test.describe('Checkliste', () => {
  const boxes = (page: Page) => page.locator('.ckl-item input');
  const checked = (page: Page) => page.locator('.ckl-item input:checked');

  test('Nach „Zurück“ gilt der gespeicherte Stand, auch wenn der Browser die Felder leert', async ({ page }) => {
    await page.goto(CHECKLISTS[0]);
    for (let i = 0; i < 5; i++) await boxes(page).nth(i).check();
    await boxes(page).evaluateAll(els => els.forEach(e => { (e as HTMLInputElement).checked = false; }));
    await back(page);
    await expect(checked(page)).toHaveCount(5);
    await boxes(page).nth(6).check();
    await page.reload();
    await expect(checked(page)).toHaveCount(6);
    await expect(page.locator('[data-ckl-count]')).toContainText('6 von');
  });

  test('Zwei Tabs behalten die Haken voneinander', async ({ page, context }) => {
    await page.goto(CHECKLISTS[0]);
    const other = await context.newPage();
    await other.goto(CHECKLISTS[0]);
    for (let i = 0; i < 3; i++) await boxes(page).nth(i).check();
    await expect(checked(other)).toHaveCount(3);
    await boxes(other).nth(8).check();
    await expect(checked(page)).toHaveCount(4);
    await page.reload();
    await expect(checked(page)).toHaveCount(4);
  });

  test('Übersetzter Text ändert den Speicher nicht, alte Haken gelten weiter', async ({ page }) => {
    await page.goto(CHECKLISTS[0]);
    await page.locator('.ckl-item span').first().evaluate(e => { e.textContent = 'Drain the cooling system'; });
    await boxes(page).first().check();
    await page.reload();
    await expect(checked(page)).toHaveCount(1);
    // Bisher stand der sichtbare Text im Speicher: Der Name muss derselbe sein.
    for (const path of CHECKLISTS) {
      await page.goto(path);
      const wrong = await boxes(page).evaluateAll(els => els.filter((e) => {
        const group = e.closest('.ckl-group')!.querySelector('.ckl-label')!.textContent;
        const text = `${group}: ${e.nextElementSibling!.textContent}`.replace(/\u00AD/g, '').replace(/\s+/g, ' ').trim();
        return text !== (e as HTMLElement).dataset.name;
      }).length);
      expect(wrong, path).toBe(0);
    }
  });
});

test('Kostenrechner: Summe und Auswahl passen nach „Zurück“ zusammen', async ({ page }) => {
  for (const path of ['/sbf-kosten/', '/en/sbf-costs/']) {
    await page.goto(path);
    const total = page.locator('[data-cc="total"]');
    const first = await total.innerText();
    await page.locator('input[name="cc-plan"][value="beide"]').check({ force: true });
    await expect(total).not.toHaveText(first);
    await page.locator('input[name="cc-plan"][value="binnen"]').evaluate(e => { (e as HTMLInputElement).checked = true; });
    await back(page);
    await expect(total, path).toHaveText(first);
  }
});

for (const [path, field, rows, word] of [
  ['/faq/', '[data-faq-search]', '.pg-faq-item', 'Sehtest'],
  ['/en/faq/', '[data-faq-search]', '.pg-faq-item', 'navigation'],
  ['/blog/', '#blog-search', '.blog-row', 'Schleuse'],
  ['/en/blog/', '#blog-search', '.blog-row', 'anchor'],
] as const) {
  test(`Suche auf ${path}: Feld und Liste gehören zusammen`, async ({ page }) => {
    // Das Skript kommt spät: Schon Getipptes zählt trotzdem.
    let release = () => {};
    const wait = new Promise<void>(r => { release = r; });
    await page.route(/_astro\/(faq|BlogIndex).*\.js/, async r => { await wait; await r.continue(); });
    await page.goto(path, { waitUntil: 'commit' });
    const input = page.locator(field), visible = page.locator(`${rows}:visible`);
    await input.fill(word);
    release();
    await page.waitForLoadState('load');
    const all = await page.locator(rows).count();
    await expect.poll(() => visible.count()).toBeLessThan(all / 2);
    expect(await visible.count()).toBeGreaterThan(0);
    // Leeres Feld nach der Rückkehr: wieder alles zeigen.
    const found = await visible.count();
    await input.evaluate(e => { (e as HTMLInputElement).value = ''; });
    await back(page);
    await expect.poll(() => visible.count()).toBeGreaterThan(found);
    // Satzzeichen ändern nichts.
    for (const typed of [`„${word}“`, `${word}?`, `(${word})`]) {
      await input.fill(typed);
      await expect(visible, typed).toHaveCount(found);
    }
    // Nur Satzzeichen: wie ein leeres Feld.
    await input.fill('?!');
    await expect.poll(() => visible.count()).toBeGreaterThan(found);
  });
}

test('Fragensuche: Satzzeichen, Bindestriche und Nummern', async ({ page }) => {
  await page.goto('/sbf-binnen-pruefungsfragen/');
  const input = page.locator('#qs-input'), status = page.locator('[data-qs-status]'), hits = page.locator('.qs-hit:visible');
  await input.fill('Schleuse');
  await expect(status).toContainText('Fragen mit „Schleuse“');
  const plain = await status.innerText();
  for (const typed of ['„Schleuse“', '"Schleuse"', 'Schleuse?']) {
    await input.fill('');
    await expect(status).toHaveText('');
    await input.fill(typed);
    await expect(status, typed).toHaveText(plain);
  }
  for (const typed of ['112.', 'Frage 112:', '112?', 'Amtliche Frage 112', 'Frage Nr. 112', '#112']) {
    await input.fill('');
    await expect(status).toHaveText('');
    await input.fill(typed);
    await expect(status, typed).toHaveText('Frage 112');
    await expect(hits, typed).toHaveCount(1);
  }
  await input.evaluate(e => { (e as HTMLInputElement).value = ''; });
  await back(page);
  await expect(hits).toHaveCount(0);
  await expect(page.locator('[data-qs-topics]')).toBeVisible();

  await page.goto('/en/sbf-coastal-exam-questions/?q=right%20of%20way');
  await expect(status).toContainText('questions with');
  const n = (await status.innerText()).match(/\d+/)![0];
  await input.fill('right-of-way');
  await expect(status).toHaveText(`${n} questions with “right-of-way”`);
});

test.describe('Skriptdatei fehlt', () => {
  test.beforeEach(({ page }) => page.route(/\/_astro\/.*\.js/, r => r.fulfill({ status: 404, body: '' })));
  const hint = (page: Page) => page.locator('[data-load-hint]:visible');

  test('Schein-Finder verweist auf die Entscheidungshilfe', async ({ page }) => {
    for (const path of ['/tools/welcher-bootsfuehrerschein/', '/en/tools/which-boating-license/']) {
      await page.goto(path);
      await expect(hint(page), path).toBeVisible();
      await expect(page.locator('.cfg-progress-bar')).toBeHidden();
    }
  });

  test('Schnelltest und Artikelfrage zeigen die Lösung', async ({ page }) => {
    await page.goto('/sbf-binnen-pruefungsfragen/');
    await expect(hint(page)).toHaveCount(2); // Schnelltest und Suche
    await expect(page.locator('.hqt-item:visible')).toHaveCount(5);
    await expect(page.locator('.hqt-item .cq-tag').first()).toBeVisible();
    await expect(page.locator('#qs-input')).toBeHidden();
    await page.goto('/blog/ausweichregeln-vorfahrt-wasser/');
    await expect(hint(page)).toBeVisible();
    await expect(page.locator('[data-aq] .cq-tag')).toBeVisible();
  });

  test('Themenseite ohne Umschalter, FAQ und Ratgeber ohne Suche, aber vollständig', async ({ page }) => {
    await page.goto('/sbf-binnen-pruefungsfragen/lichter-und-sichtzeichen/');
    await expect(hint(page)).toBeVisible();
    await expect(page.locator('.cq-mode').first()).toBeHidden();
    await page.goto('/faq/');
    await expect(hint(page)).toBeVisible();
    await expect(page.locator('[data-faq-search]')).toBeHidden();
    await page.goto('/blog/');
    await expect(hint(page)).toBeVisible();
    await expect(page.locator('#blog-search')).toBeHidden();
    await expect(page.locator('.blog-row:visible')).toHaveCount(await page.locator('.blog-row').count());
  });
});

test('Mit Skript erscheint kein Ladehinweis', async ({ page }) => {
  for (const path of ['/', '/en/', '/tools/welcher-bootsfuehrerschein/', '/sbf-see-pruefungsfragen/', '/sbf-binnen-pruefungsfragen/lichter-und-sichtzeichen/', '/faq/', '/en/faq/', '/blog/', '/en/blog/']) {
    await page.goto(path);
    expect(await page.locator('[data-load-hint]').count(), path).toBeGreaterThan(0);
    await expect(page.locator('[data-load-hint]:visible'), path).toHaveCount(0);
    await expect(page.locator('[data-dead]'), path).toHaveCount(0);
  }
});

test('Kontrastmodus: gewählte Knöpfe heben sich ab', async ({ page }) => {
  const look = (selector: string) => page.locator(selector).first().evaluate(e => { const s = getComputedStyle(e); return `${s.color} auf ${s.backgroundColor}`; });
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await page.goto('/sbf-binnen-pruefungsfragen/lichter-und-sichtzeichen/');
    const system = await page.evaluate(() => {
      const e = document.createElement('i');
      e.style.cssText = 'forced-color-adjust:none;color:HighlightText;background:Highlight';
      document.body.append(e);
      const s = getComputedStyle(e);
      return `${s.color} auf ${s.backgroundColor}`;
    });
    expect(await look('.cq-mode[aria-pressed="true"]'), colorScheme).toBe(system);
    await page.goto('/sbf-kosten/');
    expect(await look('.cb-tab input:checked + span'), colorScheme).toBe(system);
    await page.goto('/blog/');
    expect(await look('.cat-btn.active'), colorScheme).toBe(system);
  }
});

test.describe('App-Leiste nach einem Sprung', () => {
  test('erscheint, auch wenn der Startknopf nie im Bild war', async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 270 });
    await page.goto('/#pricing');
    await expect(page.locator('.hb')).toHaveClass(/is-on/);
  });
  test('weicht der Fußzeile, auch wenn der Schluss übersprungen wird', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 560 });
    await page.goto('/');
    await page.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' }));
    await expect(page.locator('.hb')).toHaveClass(/is-on/);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('.hb')).not.toHaveClass(/is-on/);
  });
});

test('FAQ drucken: Ohne ::details-content klappt das Skript alles auf und wieder zu', async ({ page }) => {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS) as (...a: string[]) => boolean;
    CSS.supports = ((...a: string[]) => (a[0].includes('details-content') ? false : supports(...a))) as typeof CSS.supports;
  });
  await page.goto('/faq/');
  const open = page.locator('.pg-faq-item[open]');
  await expect(open).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(open).toHaveCount(await page.locator('.pg-faq-item').count());
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(open).toHaveCount(1);
});

test('E-Mail-Adresse bleibt vor der Verschleierung durch Cloudflare geschützt, UBI-Quelle und Datenschutz stimmen', async ({ page }) => {
  const html = async (path: string) => (await page.request.get(path)).text();
  // Cloudflare ersetzt sonst jede Adresse durch „[email protected]“, lesbar nur mit JavaScript.
  for (const path of ['/kontakt/', '/impressum/', '/datenschutz/', '/nutzungsbedingungen/', '/en/contact/', '/en/legal/', '/en/privacy/', '/en/terms/']) {
    const body = await html(path);
    const links = body.match(/<a [^>]*href="mailto:/g)!.length;
    expect(body.match(/<!--email_off--><a [^>]*href="mailto:/g) ?? [], path).toHaveLength(links);
  }
  for (const path of ['/ubi/', '/en/ubi/']) {
    const body = await html(path);
    expect(body, path).toContain('/ABVT/DE/UBI/UBI_node.html');
    expect(body, path).not.toContain('UKW-Sprechfunkzeugnisse/UBI_node');
  }
  expect(await html('/datenschutz/')).toMatch(/oben beschriebenen Dienste weitergegeben:[^.]*Plausible/);
  expect(await html('/en/privacy/')).toMatch(/services described above:[^.]*Plausible/);
});
