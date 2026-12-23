// Checklisten zum Abhaken und Drucken in drei Ratgeber-Artikeln (Runde 4, Nr. 7).
// Die Punkte kommen beim Build aus dem Artikel selbst: die fett gedruckten
// Satzanfänge der Aufzählungen im genannten Abschnitt und Zwischenüberschriften
// ohne Aufzählung. Wer den Artikel ändert, ändert damit die Liste. `items` nur
// für Abschnitte, deren Punkte im Fließtext stehen.
import type { Lang } from './catalog';

type L = Record<Lang, string>;
interface Group {
  label: L;
  /** id der h2 im deutschen und im englischen Artikel. */
  heading: L;
  items?: Record<Lang, string[]>;
}
interface Checklist {
  slug: L;
  /** Überschrift auf dem Ausdruck. */
  title: L;
  groups: Group[];
}

export const CHECKLISTS: Checklist[] = [
  {
    slug: { de: 'boot-einwintern-checkliste-winterlager', en: 'winterizing-a-boat-checklist-for-winter-storage' },
    title: { de: 'Boot einwintern: Checkliste', en: 'Winterizing a boat: checklist' },
    groups: [
      { label: { de: 'Motor', en: 'Engine' }, heading: { de: 'motor-winterfest-machen', en: 'winterizing-the-engine' } },
      { label: { de: 'Wassersystem, Tank und Bilge', en: 'Water system, tank and bilge' }, heading: { de: 'wassersystem-tank-und-bilge', en: 'water-system-tank-and-bilge' } },
      { label: { de: 'Batterie', en: 'Battery' }, heading: { de: 'batterie-richtig-lagern', en: 'storing-the-battery-properly' } },
      { label: { de: 'Rumpf, Deck und Ausrüstung', en: 'Hull, deck and gear' }, heading: { de: 'rumpf-deck-und-ausrüstung', en: 'hull-deck-and-gear' } },
      { label: { de: 'Abdeckung und Lagerort', en: 'Cover and storage location' }, heading: { de: 'abdeckung-und-lagerort-wählen', en: 'choosing-your-storage-location-and-cover' } },
      { label: { de: 'Kontrollgänge im Winter', en: 'Check-ups during the winter' }, heading: { de: 'kontrollgänge-im-winter', en: 'check-ups-during-the-winter' } },
    ],
  },
  {
    slug: { de: 'boot-startklar-machen-fruehjahr-checkliste-saisonstart', en: 'getting-your-boat-ready-spring-checklist-season-start' },
    title: { de: 'Boot startklar machen: Checkliste', en: 'Getting your boat ready: checklist' },
    groups: [
      { label: { de: 'Rumpf und Unterwasserschiff', en: 'Hull and underwater areas' }, heading: { de: 'rumpf-und-unterwasserschiff-kontrollieren', en: 'checking-the-hull-and-underwater-areas' } },
      { label: { de: 'Motor', en: 'Engine' }, heading: { de: 'motor-startklar-machen', en: 'getting-the-engine-ready' } },
      { label: { de: 'Batterie', en: 'Battery' }, heading: { de: 'batterie-einbauen-und-prüfen', en: 'installing-and-checking-the-battery' } },
      { label: { de: 'Wassersystem, Bilge und Innenausstattung', en: 'Water system, bilge and interior' }, heading: { de: 'wassersystem-bilge-und-innenausstattung', en: 'water-system-bilge-and-interior' } },
      { label: { de: 'Sicherheitsausrüstung', en: 'Safety gear' }, heading: { de: 'sicherheitsausrüstung-auffrischen', en: 'refreshing-safety-gear' } },
      { label: { de: 'Elektronik, Navigation und Funk', en: 'Electronics, navigation and radio' }, heading: { de: 'elektronik-navigation-und-funk-prüfen', en: 'checking-electronics-navigation-and-radio' } },
      { label: { de: 'Papiere, Kennzeichen und Versicherung', en: 'Paperwork, registration and insurance' }, heading: { de: 'papiere-kennzeichen-und-versicherung-nicht-vergessen', en: 'dont-forget-paperwork-registration-and-insurance' } },
      { label: { de: 'Erste Ausfahrt', en: 'First outing' }, heading: { de: 'die-erste-ausfahrt-der-saison', en: 'the-first-outing-of-the-season' } },
    ],
  },
  {
    slug: { de: 'boots-uebernahmecheck-charterboot-eigenes-boot', en: 'boat-handover-check-charter-or-own-boat' },
    title: { de: 'Boots-Übernahmecheck: Checkliste', en: 'Boat handover check: checklist' },
    groups: [
      { label: { de: 'Papiere und Zuständigkeiten', en: 'Papers and responsibilities' }, heading: { de: 'schritt-1-papiere-und-zuständigkeiten-klären', en: 'step-1-clarify-papers-and-responsibilities' } },
      { label: { de: 'Rundgang', en: 'Walk around the boat' }, heading: { de: 'schritt-2-rundgang-an-land-bzw-am-steg', en: 'step-2-walk-around-the-boat' } },
      { label: { de: 'Sicherheitsausrüstung', en: 'Safety equipment' }, heading: { de: 'schritt-3-sicherheitsausrüstung', en: 'step-3-safety-equipment' } },
      { label: { de: 'Technik und Antrieb', en: 'Engine and technology' }, heading: { de: 'schritt-4-technik-und-antrieb', en: 'step-4-engine-and-technology' } },
      {
        label: { de: 'Einweisung und Übergabe', en: 'Briefing and handover' },
        heading: { de: 'schritt-5-einweisung-und-probefahrt', en: 'step-5-briefing-and-test-run' },
        items: { de: ['Einweisung', 'Kurze Probefahrt', 'Übergabeprotokoll', 'Fotos'], en: ['Briefing', 'Short test run', 'Handover protocol', 'Photos'] },
      },
      { label: { de: 'Beim selbst gekauften Boot', en: 'For a boat you bought' }, heading: { de: 'besonderheiten-beim-selbst-gekauften-boot', en: 'special-points-for-a-boat-you-bought' } },
    ],
  },
];

const plain = (html: string) => {
  const t = html.replace(/<[^>]+>/g, '').replace(/&shy;|\u00ad/g, '').trim().replace(/[.:]$/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Punkte eines Abschnitts aus dem fertigen Artikel-HTML (Text bleibt HTML-kodiert). */
function itemsOf(html: string, heading: string): string[] {
  const start = html.search(new RegExp(`<h2\\b[^>]*\\bid="${heading}"`));
  if (start < 0) return [];
  const rest = html.slice(start + 3);
  const end = rest.search(/<h2\b/);
  const section = end < 0 ? rest : rest.slice(0, end);
  return section.split(/(?=<h3\b)/).flatMap((part) => {
    const lead = [...part.matchAll(/<li>\s*(?:<p>)?\s*<strong>(.*?)<\/strong>/gs)].map((m) => plain(m[1]));
    const h3 = part.match(/^<h3\b[^>]*>(.*?)<\/h3>/s);
    return lead.length || !h3 ? lead : [plain(h3[1])];
  });
}

export function checklistFor(slug: string, lang: Lang, html: string) {
  const list = CHECKLISTS.find((c) => c.slug[lang] === slug);
  if (!list) return null;
  const groups = list.groups
    .map((g) => ({ label: g.label[lang], items: g.items?.[lang] ?? itemsOf(html, g.heading[lang]) }))
    .filter((g, i) => {
      if (!g.items.length) console.warn(`[checklists] ${slug}: Abschnitt „${list.groups[i].heading[lang]}“ fehlt oder hat keine Punkte`);
      return g.items.length > 0;
    });
  return { title: list.title[lang], groups };
}
