// Sichtbare Brotkrumen über dem Seitentitel. Die Seiten tragen dieselbe Ordnung
// als BreadcrumbList im Schema; hier steht sie einmal zentral, damit PageHead
// und der Blog denselben Weg nach oben zeigen. Nur die Ebenen über der Seite:
// Die aktuelle Seite hängt PageHead selbst an.
export interface Crumb { name: string; href: string }
type Lang = 'de' | 'en';

const L = {
  home: { de: { name: 'Start', href: '/' }, en: { name: 'Home', href: '/en/' } },
  licences: { de: { name: 'Führerscheine', href: '/fuehrerscheine/' }, en: { name: 'Licences', href: '/en/licenses/' } },
  binnen: { de: { name: 'SBF Binnen', href: '/sbf-binnen/' }, en: { name: 'SBF Inland', href: '/en/sbf-inland/' } },
  see: { de: { name: 'SBF See', href: '/sbf-see/' }, en: { name: 'SBF Coastal', href: '/en/sbf-coastal/' } },
  binnenQ: { de: { name: 'Prüfungsfragen', href: '/sbf-binnen-pruefungsfragen/' }, en: { name: 'Exam questions', href: '/en/sbf-inland-exam-questions/' } },
  seeQ: { de: { name: 'Prüfungsfragen', href: '/sbf-see-pruefungsfragen/' }, en: { name: 'Exam questions', href: '/en/sbf-coastal-exam-questions/' } },
  schools: { de: { name: 'Bootsfahrschulen', href: '/bootsfahrschulen/' }, en: { name: 'Boat schools', href: '/en/boat-schools/' } },
  apps: { de: { name: 'Apps im Vergleich', href: '/sbf-app/' }, en: { name: 'Apps compared', href: '/en/sbf-app/' } },
  blog: { de: { name: 'Ratgeber', href: '/blog/' }, en: { name: 'Guides', href: '/en/blog/' } },
} satisfies Record<string, Record<Lang, Crumb>>;
type Key = keyof typeof L;

// Reihenfolge zählt: Unterseiten vor ihrer Übersicht. Kosten, Prüfungsablauf und
// Basisfragen stehen wie im Schema direkt unter der Startseite: Im Menü gehören sie
// zu „Ratgeber“ und „Fragen üben“, „Führerscheine“ im Pfad widersprach dem.
const RULES: [RegExp, Key[]][] = [
  [/^\/(sbf-binnen-pruefungsfragen|en\/sbf-inland-exam-questions)\/.+/, ['binnen', 'binnenQ']],
  [/^\/(sbf-see-pruefungsfragen|en\/sbf-coastal-exam-questions)\/.+/, ['see', 'seeQ']],
  [/^\/(sbf-binnen-pruefungsfragen|en\/sbf-inland-exam-questions)\/$/, ['binnen']],
  [/^\/(sbf-see-pruefungsfragen|en\/sbf-coastal-exam-questions)\/$/, ['see']],
  [/^\/(sbf-see-navigationsaufgaben|en\/sbf-coastal-navigation-tasks)\/$/, ['see']],
  [/^\/(sbf-binnen|sbf-see|ubi|src|lrc)\/$/, ['licences']],
  [/^\/en\/(sbf-inland|sbf-coastal|ubi|src|lrc)\/$/, ['licences']],
  [/^\/(tools\/welcher-bootsfuehrerschein|en\/tools\/which-boating-license)\/$/, ['licences']],
  [/^\/(bootsfahrschulen|en\/boat-schools)\/.+/, ['schools']],
  [/^\/(sbf-see-app|sbf-binnen-app|funkschein-app|sbf-app-kostenlos)\/$/, ['apps']],
  [/^\/en\/(sbf-coastal-app|sbf-inland-app|radio-certificate-app|sbf-app-free)\/$/, ['apps']],
  [/^\/(en\/)?blog\/.+/, ['blog']],
];

/** Ebenen über der Seite, immer mit der Startseite beginnend. */
export function parentsOf(path: string, lang: Lang): Crumb[] {
  const p = path.endsWith('/') ? path : `${path}/`;
  const keys = RULES.find(([re]) => re.test(p))?.[1] ?? [];
  return (['home', ...keys] as Key[]).map((k) => L[k][lang]);
}

/** Abschnitt der Hauptnavigation, zu dem ein Pfad gehört (aktiver Menüpunkt). */
export function navSection(path: string): 'licences' | 'practice' | 'guides' | undefined {
  const p = path.replace(/^\/en(?=\/)/, '');
  if (/^\/(fuehrerscheine|licenses|sbf-binnen|sbf-inland|sbf-see|sbf-coastal|ubi|src|lrc|bootsfahrschulen|boat-schools|tools)\//.test(p)) return 'licences';
  if (/^\/(sbf-basisfragen|sbf-basic-questions|sbf-.*-(pruefungsfragen|exam-questions|navigationsaufgaben|navigation-tasks))\//.test(p)) return 'practice';
  if (/^\/(blog|faq|sbf-kosten|sbf-costs|sbf-pruefung-ablauf|sbf-exam|sbf-app|sbf-.*-app|funkschein-app|radio-certificate-app|sbf-app-.*)\//.test(p)) return 'guides';
  return undefined;
}
