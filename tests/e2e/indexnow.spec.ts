import { test, expect } from '@playwright/test';
import { KEY, changedPaths, contentHash } from '../../scripts/indexnow.mjs';

/**
 * IndexNow (SEO-Audit 01.01.2027): geänderte Seiten an Bing & Co. melden.
 * Fehlt die Schlüsseldatei, lehnt IndexNow jede Meldung ab.
 */

test('Schlüsseldatei liegt auf der Website und enthält den Schlüssel', async ({ request }) => {
  const res = await request.get(`/${KEY}.txt`);
  expect(res.status()).toBe(200);
  expect((await res.text()).trim()).toBe(KEY);
});

test('gemeldet werden nur neue, geänderte und entfernte Seiten', () => {
  const before = { '/a/': '1', '/b/': '1', '/weg/': '1' };
  expect(changedPaths(before, { '/a/': '1', '/b/': '2', '/neu/': '1' })).toEqual(['/b/', '/neu/', '/weg/']);
  expect(changedPaths(before, before)).toEqual([]);
  expect(changedPaths(null, { '/a/': '1' })).toEqual(['/a/']);
});

test('der Hash reagiert auf Text, nicht auf Asset-Namen', () => {
  const page = (text: string, asset: string) =>
    `<title>T</title><meta name="description" content="D"><main class="x"><img src="/_astro/${asset}"><p>${text}</p></main>`;
  expect(contentHash(page('Hallo', 'a.1.webp'))).toBe(contentHash(page('Hallo', 'a.2.webp')));
  expect(contentHash(page('Hallo', 'a.1.webp'))).not.toBe(contentHash(page('Moin', 'a.1.webp')));
});
