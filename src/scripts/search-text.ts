/**
 * Gemeinsame Textsuche für FAQ und Ratgeber: geschützte Leerzeichen, weiche
 * Trennstellen und Groß-/Kleinschreibung zählen nicht, und die Wörter der
 * Eingabe dürfen in beliebiger Reihenfolge vorkommen („Kosten Prüfung“).
 */
export function norm(t: string) {
  return t.toLowerCase().replace(/[\u00AD\u200B\u2060]/g, '').replace(/[\s\u00A0\u202F]+/g, ' ').trim();
}

export function words(query: string) {
  const q = norm(query);
  // Zahl und Einheit gehören zusammen („9,99 €“, „15 PS“), sonst träfe „€“ alles.
  return q ? q.replace(/(\d) (€|ps|hp|kw|kn|m|km|jahre|years)(?=\s|$)/g, '$1\u00A0$2').split(' ').map((w) => w.replace('\u00A0', ' ')) : [];
}

export function matches(text: string, query: string) {
  const hay = norm(text);
  return words(query).every((w) => hay.includes(w));
}
