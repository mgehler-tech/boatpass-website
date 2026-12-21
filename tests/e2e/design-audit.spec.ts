import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/**
 * Design-Audit 2026-11-30: Verträge, die seitenweit gelten sollen. Überlauf und
 * Wortbrüche auf schmalen Schirmen, ein Standort in der Navigation, Landmarken,
 * das ganze Handy im Seitenkopf, Vergleichstabelle, 404 und Schreibweisen.
 */

test.beforeEach(async ({ page }) => {
  // Plausible hängt offline; die Seite braucht es für keinen Test.
  await page.route(/plausible\.io/, r => r.abort());
});

// Alle Adressen aus der gebauten Sitemap; 404 und /app/ stehen nicht darin.
const sitemap = () => [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/boatpass\.de([^<]+)<\/loc>/g)].map(m => m[1]);

/** Wörter, die der Browser ohne Trennstelle mitten im Wort umbricht. */
const brokenWords = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const range = document.createRange();
  for (const el of document.querySelectorAll('main h1, main h2, main h3')) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.textContent ?? '';
      for (const m of text.matchAll(/[^\s­​\/\-–]+/g)) {
        const tops = new Set<number>();
        for (let i = 0; i < m[0].length; i++) {
          range.setStart(n, m.index! + i);
          range.setEnd(n, m.index! + i + 1);
          // Letztes Rechteck: davor liegt am Zeilenanfang der eingefügte Trennstrich.
          const r = [...range.getClientRects()].pop();
          if (r && r.width > 0) tops.add(Math.round(r.top));
        }
        if (tops.size > 1) out.push(m[0]);
      }
    }
  }
  return out;
});

test.describe('Schmale Schirme', () => {
  for (const width of [320, 360, 390]) {
    test(`keine Seite scrollt waagerecht, kein Titelwort bricht (${width}px)`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // Nur Dokument, Stile und Schriften: Bilder und Skripte ändern die Breite nicht.
      await page.route(/\.(webp|png|jpe?g|svg|js|mp4)(\?|$)/, r => r.abort());
      const bad: string[] = [];
      for (const path of [...sitemap(), '/app/?stay', '/en/app/?stay', '/404.html']) {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => document.fonts.ready.then(() => null));
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        const words = await brokenWords(page);
        if (over > 0) bad.push(`${path}: ${over}px Überlauf`);
        if (words.length) bad.push(`${path}: ${words.join(', ')}`);
      }
      expect(bad).toEqual([]);
    });
  }

  test('Kopfzeile bei 320px: Menü-Button steht ganz im Bild, Textgröße 200 % läuft nicht heraus', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/sbf-binnen/');
    const box = (await page.locator('#mobile-menu-btn').boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const line = (await page.locator('#mobile-menu-btn .hamburger-line').first().boundingBox())!;
    expect(line.x + line.width).toBeLessThanOrEqual(308);
    await page.setViewportSize({ width: 375, height: 740 });
    for (const path of ['/', '/sbf-binnen/', '/sbf-kosten/', '/blog/wetterkunde-beaufort/', '/sbf-app/', '/faq/', '/sbf-binnen-pruefungsfragen/fragebogen/', '/datenschutz/', '/sbf-pruefung-ablauf/', '/sbf-see-pruefungsfragen/fahrwasser-und-schifffahrtszeichen/']) {
      await page.goto(path);
      await page.addStyleTag({ content: 'html{font-size:200%!important}' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
  });

  test('Vergleichstabelle und Kostentabelle stapeln sich, nichts liegt außerhalb', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const path of ['/sbf-binnen/', '/sbf-kosten/', '/tools/welcher-bootsfuehrerschein/', '/en/sbf-inland/', '/en/sbf-costs/']) {
      await page.goto(path);
      const clipped = await page.locator('main table').evaluateAll(els => els.filter(t => t.getClientRects().length > 0 && t.getBoundingClientRect().right > window.innerWidth).length);
      expect(clipped, path).toBe(0);
    }
  });
});

test('Schein-Tabs im Hero passen auf jeder Breite in die Pille', async ({ page }) => {
  for (const path of ['/', '/en/']) {
    for (const width of [320, 360, 375, 768, 1023, 1024, 1060, 1100, 1140, 1280]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto(path);
      const tabs = page.locator('.hh-chips');
      expect(await tabs.evaluate(el => el.scrollWidth - el.clientWidth), `${path} ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test.describe('Navigation', () => {
  for (const { path, trigger, crumb } of [
    { path: '/sbf-binnen/', trigger: '#licenses-trigger', crumb: '/fuehrerscheine/' },
    { path: '/en/sbf-inland/', trigger: '#licenses-trigger', crumb: '/en/licenses/' },
    { path: '/blog/wichtigste-knoten-sbf/', trigger: '#guides-trigger', crumb: '/blog/' },
  ]) {
    test(`${path}: aktiver Menüpunkt und Brotkrumen`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await expect(page.locator(trigger)).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('.site-nav .nav-dropdown-trigger[aria-current], .site-nav > [aria-current]')).toHaveCount(1);
      await expect(page.locator(`.pg-crumbs a[href="${crumb}"]`)).toHaveCount(1);
      // Artikel: Der lange Titel steht direkt darunter, die Krume endet beim Ratgeber.
      await expect(page.locator('.pg-crumbs [aria-current="page"]')).toHaveCount(path.includes('/blog/') ? 0 : 1);
    });
  }

  test('Abschluss-Banner liegt in main, Footer-Titel sind h2', async ({ page }) => {
    for (const path of ['/sbf-binnen/', '/blog/wichtigste-knoten-sbf/', '/en/sbf-inland/']) {
      await page.goto(path);
      await expect(page.locator('main .cta-banner-card')).not.toHaveCount(0);
      expect(await page.locator('.cta-banner-card').evaluateAll(els => els.every(e => !!e.closest('main')))).toBe(true);
    }
    await page.goto('/404.html');
    const levels = await page.locator('h1, h2, h3, h4').evaluateAll(els => els.map(e => Number(e.tagName[1])));
    levels.forEach((l, i) => expect(l - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1));
  });
});

test.describe('Seitenkopf der Lizenzseiten', () => {
  for (const path of ['/sbf-binnen/', '/sbf-see/', '/ubi/', '/src/', '/lrc/', '/en/sbf-inland/', '/en/src/']) {
    test(`${path}: ganzes Handy auf dem Foto, Desktop und mobil`, async ({ page }) => {
      for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
        await page.setViewportSize(vp);
        await page.goto(path);
        const stage = (await page.locator('.pg-stage').boundingBox())!;
        const phone = (await page.locator('.pg-stage .pg-phone').boundingBox())!;
        expect(phone.y).toBeGreaterThanOrEqual(stage.y);
        expect(phone.y + phone.height).toBeLessThanOrEqual(stage.y + stage.height);
        expect(phone.x).toBeGreaterThanOrEqual(stage.x);
        expect(phone.x + phone.width).toBeLessThanOrEqual(stage.x + stage.width);
        await expect(page.locator('.pg-stage .pg-phone img')).toHaveAttribute('alt', /BoatPass/);
      }
    });
  }
});

test.describe('App-Vergleich', () => {
  for (const { path, own } of [{ path: '/sbf-app/', own: 'meine App' }, { path: '/en/sbf-app/', own: 'my app' }]) {
    test(`${path}: jede App einmal, eigene offen und markiert, Rest klappt auf`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      const rows = page.locator('table.cmp .cmp-row');
      const n = await rows.count();
      expect(n).toBeGreaterThanOrEqual(5);
      await expect(page.locator('table.cmp .cmp-more:visible')).toHaveCount(1);
      await expect(rows.filter({ hasText: own })).toHaveCount(1);
      const toggle = page.locator('.cmp-toggle').nth(1);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('table.cmp .cmp-more:visible')).toHaveCount(2);
      // Vorher 10.431 px Vergleich am Handy (V1).
      expect((await page.locator('table.cmp').boundingBox())!.height).toBeLessThan(4000);
    });
  }
});

test.describe('404', () => {
  test('Foto, ein Hauptweg, Textlinks', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText('Niemand');
    await expect(page.locator('main .h-btn')).toHaveCount(1);
    await expect(page.locator('main img:visible').first()).toBeVisible();
  });
});

test.describe('Katalogseiten', () => {
  for (const path of ['/sbf-binnen-pruefungsfragen/lichter-und-sichtzeichen/', '/sbf-basisfragen/']) {
    test(`${path}: Umschalter Lesen/Testen, erste Frage im ersten Handy-Bildschirm, Kopf-Button ab Tablet`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('.cq-mode')).toHaveCount(2);
      // Am Handy knapper Kopf ohne Knöpfe, der Umschalter ist der Weg zum Test.
      expect((await page.locator('.cq-list').first().boundingBox())!.y).toBeLessThan(812);
      await expect(page.locator('.pg-head .pg-actions')).toBeHidden();
      await page.setViewportSize({ width: 768, height: 900 });
      await page.locator('.pg-head a[href^="#"]').first().click();
      await expect(page.locator('.cq-mode[data-cq-mode="test"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.cq-toolbar')).toBeInViewport();
    });
  }

});

test.describe('Text', () => {
  const html = (p: string) => readFileSync('dist' + p + (p.endsWith('/') ? 'index.html' : ''), 'utf8')
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '');
  const text = (p: string) => html(p).replace(/<[^>]+>/g, ' ');

  test('eine Schreibweise des Namens, keine Zeichen als Icons, geschützte Preise', () => {
    const bad: string[] = [];
    for (const p of sitemap()) {
      const t = text(p);
      if (/\bBoatpass\b/.test(t) && !/rezension|review/i.test(p) && !['/', '/en/'].includes(p)) bad.push(`${p}: Boatpass`);
      if (/[✓✗★☆↗←]/.test(t)) bad.push(`${p}: ${t.match(/.{0,20}[✓✗★☆↗←].{0,20}/)![0]}`);
      if (/\d €/.test(t)) bad.push(`${p}: normales Leerzeichen vor €`);
      if (/„[^“”"„]{1,60}"/.test(t)) bad.push(`${p}: gerades Schlusszeichen`);
      if (p.startsWith('/en/') && /\blicens(e|es)\b/i.test(t)) bad.push(`${p}: license`);
      // Britisch statt amerikanisch (Audit 2, W4); die amtlichen Fragen sind ausgenommen.
      if (p.startsWith('/en/') && !/(exam-questions|basic-questions)/.test(p) && /\b(colors?|colored|(?<!flow )meters|maneuvers?|recognized|behavior)\b/i.test(t)) bad.push(`${p}: ${t.match(/.{0,20}\b(colors?|colored|(?<!flow )meters|maneuvers?|recognized|behavior)\b.{0,20}/i)![0]}`);
    }
    expect(bad).toEqual([]);
  });

  test('Bilder zu Prüfungsfragen beschreiben das Motiv', () => {
    const generic = sitemap().filter(p => /alt="[^"]*(Prüfungsfrage \d+ – Abbildung|Abbildung zu Frage \d+|Figure for question \d+)/.test(html(p)));
    expect(generic).toEqual([]);
  });

  test('Knoten-Artikel zeigt die Knoten', async ({ page }) => {
    for (const p of sitemap().filter(x => x.includes('knoten') || x.includes('knots')).filter(x => x.includes('/blog/')).slice(0, 2)) {
      await page.goto(p);
      expect(await page.locator('article img[src*="knoten"]').count(), p).toBeGreaterThanOrEqual(8);
    }
  });
});
