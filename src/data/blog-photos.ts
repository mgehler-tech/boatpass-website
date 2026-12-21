// Wasserfoto zum Thema eines Artikels, solange er kein eigenes Titelbild hat:
// Aufmacher der Ratgeber-Übersicht und Ratgeber-Menü im Header. Passt keines
// der Fotos zum Thema, gibt es keines: Dasselbe Nebelfoto stand sonst an drei
// Orten neben Artikeln, mit denen es nichts zu tun hatte (Audit 2, R20).
import type { CollectionEntry } from 'astro:content';
import binnenDay from '../assets/images/hero/binnen-day-wide.webp';
import seeDay from '../assets/images/hero/see-day-wide.webp';
import funkDay from '../assets/images/hero/funk-day-wide.webp';

export function leadPhoto(post: CollectionEntry<'blog'>) {
  const text = `${post.id} ${post.data.title}`.toLowerCase();
  if (/funk|radio|src|ubi|lrc|mayday/.test(text)) return { day: funkDay };
  if (/see-|coastal|gezeiten|tide|kurs|chart|karte|navigation|seenot|distress/.test(text)) return { day: seeDay };
  if (/binnen|inland|schleuse|lock|rhein|see\b|hafen|anleg|fahrwasser|fahrrinne|fairway|tonne|betonn|buoy|ankern|anchoring/.test(text)) return { day: binnenDay };
  return null;
}
