// Verwandte Artikel: Ähnlichkeit über gemeinsame Schlagworte statt über die
// Kategorie (Audit 2, U15: „Knoten" schlug Gesundheit, KVR und Sehtest vor).
// Je Artikel ein Wortvektor aus Titel (dreifach), Beschreibung, Schlagworten
// und Zwischenüberschriften; seltene Wörter zählen mehr (tf-idf), Vergleich per
// Kosinus. Wortanfänge statt ganzer Wörter, damit „Knoten" und „Knotenkunde",
// „Licht" und „Lichterführung" zusammenfinden.
import type { CollectionEntry } from 'astro:content';

type Post = CollectionEntry<'blog'>;

const STOP = new Set([
  'der', 'die', 'das', 'und', 'oder', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'mit', 'von', 'vom', 'vor', 'fuer', 'zum', 'zur',
  'den', 'dem', 'des', 'ist', 'sind', 'wie', 'was', 'wer', 'wann', 'warum', 'ueber', 'unter', 'nach', 'als', 'auch', 'nicht', 'man', 'dein',
  'deine', 'sich', 'mehr', 'pro', 'bis', 'ohne', 'gegen', 'werden', 'muss', 'musst', 'kann', 'sowie', 'haeufige', 'fragen', 'fazit', 'kurz',
  'welche', 'welcher', 'welches', 'worauf', 'achten', 'richtig', 'wichtig', 'pruefung', 'boot', 'sportboot', 'sbf', 'erklaert', 'tipps',
  'sportbootfuehrerschein', 'fuehrerschein', 'bootsfuehrerschein', 'binnen', 'boatpass',
  'the', 'and', 'for', 'with', 'from', 'are', 'was', 'were', 'how', 'what', 'who', 'where', 'when', 'why', 'your', 'you', 'not', 'more',
  'about', 'into', 'than', 'then', 'that', 'this', 'these', 'those', 'its', 'without', 'against', 'need', 'must', 'can', 'does', 'exam',
  'questions', 'boating', 'licence', 'license', 'german', 'germany', 'inland', 'coastal', 'explained', 'tips', 'conclusion',
]);

const stems = (text: string) =>
  text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.slice(0, 6));

type Index = { posts: Post[]; vec: Map<string, Map<string, number>> };
const cache = new Map<string, Index>();

function build(posts: Post[]): Index {
  const tf = new Map(posts.map((p) => {
    const heads = [...(p.body ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1]).join(' ');
    const words = [...stems(`${p.data.title} `.repeat(3)), ...stems(p.data.description), ...stems(p.data.tags.join(' ')), ...stems(heads)];
    const n = new Map<string, number>();
    for (const w of words) n.set(w, (n.get(w) ?? 0) + 1);
    return [p.id, n] as const;
  }));
  const df = new Map<string, number>();
  for (const n of tf.values()) for (const w of n.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  const vec = new Map<string, Map<string, number>>();
  for (const [id, n] of tf) {
    const v = new Map<string, number>();
    let len = 0;
    for (const [w, c] of n) {
      const x = Math.sqrt(c) * Math.log(posts.length / df.get(w)!);
      v.set(w, x);
      len += x * x;
    }
    for (const [w, x] of v) v.set(w, x / Math.sqrt(len || 1));
    vec.set(id, v);
  }
  return { posts, vec };
}

/** Die `count` ähnlichsten Artikel derselben Sprache. */
export function relatedPosts(post: Post, all: Post[], count = 3): Post[] {
  const key = post.data.lang;
  if (!cache.has(key)) cache.set(key, build(all.filter((p) => p.data.lang === key)));
  const { posts, vec } = cache.get(key)!;
  const own = vec.get(post.id) ?? new Map<string, number>();
  const score = (p: Post) => {
    let sum = 0;
    for (const [w, x] of vec.get(p.id)!) sum += x * (own.get(w) ?? 0);
    return sum;
  };
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || b.p.data.date.getTime() - a.p.data.date.getTime())
    .slice(0, count)
    .map(({ p }) => p);
}
