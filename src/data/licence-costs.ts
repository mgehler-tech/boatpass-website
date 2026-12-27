// Kosten der Sportbootführerscheine in Cent: eine Quelle für die Balken, den
// Kostenrechner und die Rechenbeispiele auf /sbf-kosten/ und /en/sbf-costs/.
// Prüfungsgebühren: Gebührentabelle PA München/Nürnberg (bundesweit einheitlich,
// geprüft am 27.12.2026). Alle übrigen Werte sind Erfahrungsspannen, keine
// Festpreise, und stehen so auch im Text der Seiten.
import { PRICES } from './stores';

export type CostPlan = 'binnen' | 'see' | 'beide' | 'ergaenzung';
export type CostWay = 'app' | 'online' | 'course';
export type Range = [min: number, max: number];

/** „ergaenzung": SBF Binnen, wenn der SBF See schon vorhanden ist. */
export const EXAM_FEES: Record<CostPlan, number> = { binnen: 13078, see: 14838, beide: 17861, ergaenzung: 8343 };

/** Komplettkurs für einen Schein, Prüfungsgebühr inklusive. */
export const COURSE_TOTAL: Range = [50000, 65000];
/** Onlinekurs mit Praxisausbildung für einen Schein, ohne Prüfungsgebühr. */
const ONLINE: Range = [34000, 40000];
/** Praxisausbildung einzeln gebucht. Mit SBF See entfällt die Praxisprüfung Binnen. */
const PRACTICE: Record<CostPlan, Range> = { binnen: [5000, 15000], see: [5000, 20000], beide: [8000, 25000], ergaenzung: [0, 0] };
const MEDICAL: Range = [3000, 6500];
const PHOTO: Range = [500, 1500];

const PRODUCT = { binnen: 'sbfBinnen', see: 'sbfSee', beide: 'bundleSbf', ergaenzung: 'sbfBinnen' } as const;
const app = (plan: CostPlan): Range => {
  const prices = Object.values(PRICES[PRODUCT[plan]]).filter((v): v is number => v !== null);
  return [Math.min(...prices), Math.max(...prices)];
};
const add = (...parts: Range[]): Range => parts.reduce<Range>((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]);

export interface Cost {
  exam: number;
  /** Lernen und Praxis; null: dafür gibt es keinen belegten Richtwert. */
  learn: Range | null;
  /** Ärztliches Zeugnis und Passfoto. */
  papers: Range;
  /** Summe; ohne Richtwert nur die übrigen Posten. */
  total: Range;
}

/** `quote`: Preis aus einem Angebot (Cent, ohne Prüfungsgebühr) statt der Spanne. */
export function licenceCost(plan: CostPlan, way: CostWay, quote: number | null = null): Cost {
  const exam = EXAM_FEES[plan];
  const single = plan === 'binnen' || plan === 'see';
  let learn: Range | null;
  if (way === 'app') learn = add(app(plan), quote === null ? PRACTICE[plan] : [quote, quote]);
  else if (quote !== null) learn = [quote, quote];
  else if (!single) learn = null;
  else learn = way === 'online' ? ONLINE : [COURSE_TOTAL[0] - exam, COURSE_TOTAL[1] - exam];
  const papers = add(MEDICAL, PHOTO);
  return { exam, learn, papers, total: add([exam, exam], learn ?? [0, 0], papers) };
}

/** Spanne in vollen Euro: „226–371 €" bzw. „€226–371". Wortverbinder und
    geschütztes Leerzeichen halten sie in schmalen Tabellenspalten zusammen. */
export function euroRange([min, max]: Range, lang: 'de' | 'en'): string {
  const a = Math.round(min / 100);
  const b = Math.round(max / 100);
  const value = a === b ? `${a}` : `${a}\u2060–\u2060${b}`;
  return lang === 'de' ? `${value}\u00a0€` : `€${value}`;
}
