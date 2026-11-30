// Kleine Fassungen der Blogbilder: Titelbilder (.jpg) als WebP in 720 und 1440 px,
// Knotenzeichnungen in 360 und 720 px. Nach jedem neuen Titelbild ausführen:
//   node scripts/blog-images.mjs
// BlogLayout nutzt die Fassungen, sobald sie neben dem Original liegen.
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const dir = new URL('../public/images/blog/', import.meta.url).pathname;
for (const f of readdirSync(dir).filter((x) => /\.(jpe?g|png)$/.test(x))) {
  for (const w of [720, 1440]) await sharp(dir + f).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(dir + f.replace(/\.\w+$/, `-${w}.webp`));
}
for (const f of readdirSync(dir + 'knoten').filter((x) => /[a-z]\.webp$/.test(x))) {
  for (const w of [360, 720]) await sharp(dir + 'knoten/' + f).resize({ width: w }).webp({ quality: 78 }).toFile(dir + 'knoten/' + f.replace('.webp', `-${w}.webp`));
}
