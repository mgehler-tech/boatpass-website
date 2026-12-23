import { test, expect } from '@playwright/test';

/**
 * Funkseiten: Der Preis im jeweils anderen Store ist normaler Text und braucht
 * mindestens 4,5:1 (WCAG 1.4.3), hell wie dunkel. Deckkraft zählt mit, weil
 * sie die Farbe aufhellt, ohne dass `color` sich ändert.
 */
for (const scheme of ['light', 'dark'] as const) {
  for (const path of ['/ubi/', '/src/', '/lrc/', '/en/ubi/', '/en/src/', '/en/lrc/']) {
    test(`Preis im anderen Store ist AA-lesbar: ${path} (${scheme})`, async ({ page }) => {
      await page.route(/plausible\.io/, r => r.abort());
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const alt = page.locator('.rq-price .pp-alt');
      await expect(alt).toBeVisible();
      const ratio = await alt.evaluate((el) => {
        const rgba = (c: string) => {
          const [r, g, b, a = 1] = c.match(/\d+(\.\d+)?/g)!.map(Number);
          return { rgb: [r, g, b], a };
        };
        let opacity = 1;
        let bg: number[] | null = null;
        for (let n: Element | null = el; n; n = n.parentElement) {
          const s = getComputedStyle(n);
          opacity *= Number(s.opacity);
          const c = rgba(s.backgroundColor);
          if (!bg && c.a === 1) bg = c.rgb;
        }
        const back = bg ?? [255, 255, 255];
        const fg = rgba(getComputedStyle(el).color).rgb.map((v, i) => v * opacity + back[i] * (1 - opacity));
        const lum = (c: number[]) => {
          const [r, g, b] = c.map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const [hi, lo] = [lum(fg), lum(back)].sort((a, b) => b - a);
        return (hi + 0.05) / (lo + 0.05);
      });
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
}
