import { OGImageRoute } from 'astro-og-canvas';
import { getCollection } from 'astro:content';

// Alle Blog-Artikel (DE + EN) als Quelle. Key = post.id, z.B. "de/5-tipps-sbf-bestehen".
const posts = await getCollection('blog');
const pages = Object.fromEntries(posts.map((p) => [p.id, p.data]));

export const { getStaticPaths, GET } = await OGImageRoute({
  param: 'route',
  pages,
  getImageOptions: (_path, page) => ({
    title: page.title,
    description:
      page.lang === 'de'
        ? 'Sportbootführerschein einfach lernen – BoatPass'
        : 'Learn your boating licence the easy way – BoatPass',
    // Papierton, Tinte, Logo: dieselbe Sprache wie die Website. Verläufe schließt
    // PRODUCT.md aus (Audit 3, Q2). Schrift: Archivo, schmal und fett, als feste
    // Schnittdatei (CanvasKit kann keine variablen Breiten).
    bgGradient: [[240, 244, 250]],
    border: { color: [36, 73, 216], width: 14, side: 'block-end' },
    padding: 72,
    logo: { path: './src/assets/images/og-logo.png', size: [300] },
    font: {
      title: { color: [11, 21, 48], size: 68, weight: 'Bold', lineHeight: 1.08, families: ['Archivo OG'] },
      description: { color: [76, 86, 107], size: 30, weight: 'Medium', lineHeight: 1.4, families: ['Inter'] },
    },
    fonts: ['./src/assets/fonts/archivo-og.ttf', './src/assets/fonts/Inter.ttf'],
    format: 'PNG',
  }),
});
