/**
 * Die 15 amtlichen Navigationsaufgaben SBF See: Ausgangslage und Teilfragen.
 *
 * Ausgezählt am 27.12.2026 auf den 15 ELWIS-Seiten (Stand dort: 01.08.2023),
 * Teilfragen nach den Katalogfragen 286–300. Ausgangslage in eigenen Worten,
 * Lösungen stehen nur bei ELWIS und in der App. Die Zahlen im Übungsplan
 * (Artikel sbf-see-navigationsaufgaben-erklaert, DE und EN) stammen von hier.
 */
interface L { de: string; en: string }

export const NAV_TYPES = {
  286: { de: 'Rechtweisender Kurs (rwK)', en: 'true course' },
  287: { de: 'Kurs eintragen', en: 'plot the course' },
  288: { de: 'Magnetkompasskurs (MgK)', en: 'compass course' },
  289: { de: 'Peilungen umrechnen', en: 'convert bearings' },
  290: { de: 'Peilungen eintragen', en: 'plot bearings' },
  291: { de: 'Position ablesen', en: 'read a position' },
  292: { de: 'Position eintragen', en: 'plot a position' },
  293: { de: 'Distanz', en: 'distance' },
  294: { de: 'Koppelort', en: 'dead-reckoning position' },
  295: { de: 'Besteckversetzung', en: 'set and drift' },
  296: { de: 'Zeit', en: 'time' },
  297: { de: 'Geschwindigkeit', en: 'speed' },
  298: { de: 'Bedeutung eines Zeichens', en: 'meaning of a mark' },
  299: { de: 'Zeichen beschreiben', en: 'describe a mark' },
  300: { de: 'Karteneintragung', en: 'chart entry' },
} satisfies Record<number, L>;
export type NavType = keyof typeof NAV_TYPES;

export const NAV_TASKS: { start: L; types: NavType[] }[] = [
  { start: { de: 'Von Borkum nach Cuxhaven, ab Tonne „TG19/Weser 2“', en: 'Borkum to Cuxhaven, from buoy “TG19/Weser 2”' }, types: [286, 288, 293, 296, 294, 289, 290, 295, 299] },
  { start: { de: 'Von Helgoland nach Cuxhaven', en: 'Heligoland to Cuxhaven' }, types: [291, 300, 286, 287, 299, 296, 294, 289, 295] },
  { start: { de: 'Aus der Jade nach Langeoog', en: 'From the Jade to Langeoog' }, types: [291, 287, 286, 288, 296, 300, 289, 290, 299] },
  { start: { de: 'Ab Langeoog, Tonne „Accumer Ee“', en: 'Leaving Langeoog, buoy “Accumer Ee”' }, types: [291, 287, 286, 288, 299, 294, 300, 289, 290] },
  { start: { de: 'Aus der Küstenverkehrszone in die Jade', en: 'From the inshore traffic zone into the Jade' }, types: [289, 290, 291, 287, 286, 288, 296, 299, 294] },
  { start: { de: 'Aus der Alten Weser in die Elbe', en: 'From the Alte Weser into the Elbe' }, types: [291, 287, 286, 288, 299, 289, 290, 297, 300] },
  { start: { de: 'Aus der Elbe auslaufend, ab Tonne „Außenelbe-Reede 2“', en: 'Leaving the Elbe, from buoy “Außenelbe-Reede 2”' }, types: [291, 299, 286, 287, 296, 298, 289, 290, 295] },
  { start: { de: 'Deutsche Bucht, Verkehrstrennungsgebiet Jade Approach queren', en: 'German Bight, crossing the Jade Approach traffic separation scheme' }, types: [290, 291, 300, 287, 293, 288, 286, 296, 299] },
  { start: { de: 'Elbe seewärts, dann zum Leuchtturm „Alte Weser“', en: 'Down the Elbe, then to the “Alte Weser” lighthouse' }, types: [296, 288, 299, 300, 292, 289, 290, 293, 297] },
  { start: { de: 'Aus der Alten Weser, ab Tonne „A10“', en: 'Leaving the Alte Weser, from buoy “A10”' }, types: [291, 299, 287, 286, 288, 297, 298, 289, 290] },
  { start: { de: 'Deutsche Bucht, Einlaufen in die Neue Weser', en: 'German Bight, entering the Neue Weser' }, types: [292, 300, 286, 287, 288, 299, 296, 289, 290] },
  { start: { de: 'Aus der Jade nach Norden, ab Wangerooger Fahrwasser', en: 'From the Jade northwards, from the Wangerooge fairway' }, types: [291, 287, 286, 288, 299, 294, 290, 295, 298] },
  { start: { de: 'Von Helgoland nach Bremerhaven', en: 'Heligoland to Bremerhaven' }, types: [289, 290, 291, 298, 287, 286, 288, 297, 299] },
  { start: { de: 'Von Neuwerk nach Husum', en: 'Neuwerk to Husum' }, types: [299, 300, 291, 287, 286, 288, 293, 289, 290] },
  { start: { de: 'Von der Weser in die Elbmündung', en: 'From the Weser into the mouth of the Elbe' }, types: [289, 290, 291, 286, 288, 293, 300, 299, 292] },
];

/** Kommen in fast jeder Aufgabe vor und stehen deshalb nicht in der Übersicht. */
const COMMON: NavType[] = [286, 287, 288, 289, 290, 291, 299];

export const navTaskRows = (lang: 'de' | 'en') => NAV_TASKS.map((t, i) => {
  const extra = t.types.filter((n) => !COMMON.includes(n)).map((n) => NAV_TYPES[n][lang]).join(', ');
  return {
    label: `${lang === 'de' ? 'Aufgabe' : 'Task'} ${i + 1}`,
    cells: [t.start[lang], extra[0].toUpperCase() + extra.slice(1)],
  };
});

// Selbstprüfung beim Build: je Aufgabe neun verschiedene Teilfragen.
if (NAV_TASKS.length !== 15 || NAV_TASKS.some((t) => new Set(t.types).size !== 9)) throw new Error('Navigationsaufgaben unvollständig');
