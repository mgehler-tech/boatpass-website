import { test, expect } from '@playwright/test';

/**
 * WCAG 2.4.11 Focus Not Obscured (Minimum): Beim Zurück-Tabben (Umschalt+Tab)
 * darf das fokussierte Element nie komplett hinter der mitlaufenden 64-px-
 * Kopfzeile verschwinden. Vorher scrollte der Browser es an die Oberkante,
 * z. B. die FAQ-Fragen auf /faq/ oder die Chips der Lernweg-Sektion.
 */

test.beforeEach(async ({ page }) => {
  await page.route(/plausible\.io/, r => r.abort());
});

for (const path of ['/', '/faq/', '/sbf-binnen/']) {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['mobile', { width: 412, height: 915 }]] as const) {
    test(`Shift+Tab hält den Fokus sichtbar unter der Kopfzeile: ${path} (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLElement>('main a[href], main button, main [tabindex="0"]')]
          .filter(e => e.offsetParent);
        all[all.length - 1].focus();
      });

      const hidden: string[] = [];
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Shift+Tab');
        const state = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body || el.closest('header')) return null;
          const r = el.getBoundingClientRect();
          const headerBottom = document.querySelector('header')!.getBoundingClientRect().bottom;
          return { hidden: r.height > 0 && r.bottom <= headerBottom + 1, text: (el.textContent ?? '').trim().slice(0, 50) };
        });
        if (!state) break;
        if (state.hidden) hidden.push(state.text);
      }
      expect(hidden, 'komplett hinter der Kopfzeile fokussiert').toEqual([]);
    });
  }
}
