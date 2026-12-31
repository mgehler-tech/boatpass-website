// Amtliche Prüfungsfragen in Ratgeber-Artikeln („So wird das gefragt“).
// Je Eintrag: Frage, dann Artikel und Abschnitt (id der Überschrift), an dessen
// Ende sie steht. Nur eintragen, wenn genau dieser Abschnitt die richtige
// Antwort erklärt und das Bild der Frage dort nicht schon mit Lösung steht.
import type { CatalogKey, Lang } from './catalog';

export interface ArticleQuestionRef {
  catalog: CatalogKey;
  n: number;
  de: [article: string, heading: string];
  en: [article: string, heading: string];
}

export const ARTICLE_QUESTIONS: ArticleQuestionRef[] = [
  { catalog: 'basis', n: 40, de: ['anlegen-ablegen-hafenmanoever', 'anlegen-schritt-für-schritt'], en: ['docking-undocking-harbor-maneuvers', 'docking-step-by-step'] },
  { catalog: 'basis', n: 54, de: ['bootsbatterie-bordelektrik-starterbatterie-verbraucherbatterie-landstrom', 'die-lichtmaschine-und-die-ladekontrolle'], en: ['boat-battery-and-electrics-starter-house-battery-shore-power', 'the-alternator-and-the-charge-warning-light'] },
  { catalog: 'basis', n: 62, de: ['gasanlage-an-bord-kocher-gasflaschen-gaswarner', 'wohin-mit-der-gasflasche'], en: ['gas-system-on-board-stove-cylinders-gas-detector', 'where-to-put-the-gas-cylinder'] },
  { catalog: 'basis', n: 53, de: ['aussenborder-basiswartung', 'impeller-das-unterschätzte-verschleißteil'], en: ['outboard-motor-basic-maintenance', 'impeller-the-underrated-wear-part'] },
  { catalog: 'basis', n: 14, de: ['ausweichregeln-vorfahrt-wasser', 'entgegengesetzte-kurse-von-vorn'], en: ['right-of-way-collision-rules', 'head-on'] },
  { catalog: 'binnen', n: 73, de: ['boot-fahren-ohne-fuehrerschein-15-ps', 'ab-wann-brauchst-du-den-sportbootführerschein'], en: ['boating-without-license-15-hp', 'when-do-you-need-the-sportbootführerschein'] },
  { catalog: 'binnen', n: 232, de: ['bootskennzeichen-registrierungspflicht-sportboot', 'amtlich-oder-amtlich-anerkannt'], en: ['boat-registration-and-identification-requirements-germany', 'official-or-officially-recognised'] },
  { catalog: 'binnen', n: 184, de: ['fahrwasser-fahrrinne-fahrwassermitte', 'die-fahrwassermitte'], en: ['fairway-channel-mid-channel-where-to-drive', 'mid-fairway'] },
  { catalog: 'binnen', n: 245, de: ['festmacherleinen-fender-leinenfuehrung', 'leinen-und-fender-in-der-schleuse'], en: ['mooring-lines-fenders-securing-a-boat', 'lines-and-fenders-in-a-lock'] },
  { catalog: 'see', n: 254, de: ['gezeiten-zwoelftelregel', 'die-grundbegriffe'], en: ['tides-rule-of-twelfths', 'the-basic-terms'] },
  { catalog: 'see', n: 73, de: ['kollisionsverhuetungsregeln-kvr-ueberblick', 'wo-gelten-die-kvr'], en: ['colregs-collision-regulations-overview', 'where-do-the-colregs-apply'] },
  { catalog: 'see', n: 242, de: ['kompass-missweisung-deviation-erklaert', 'die-deviationstabelle-für-jeden-kurs-ein-eigener-wert'], en: ['compass-variation-deviation-explained', 'the-deviation-table-a-different-value-for-every-heading'] },
  { catalog: 'basis', n: 7, de: ['lichterfuehrung-erklaert', 'segelfahrzeug-in-fahrt'], en: ['navigation-lights-explained', 'sailing-vessel-underway'] },
  { catalog: 'basis', n: 10, de: ['nachtfahrt-sportboot', 'lichterführung-sehen-und-gesehen-werden'], en: ['boating-at-night', 'lights-seeing-and-being-seen'] },
  { catalog: 'see', n: 281, de: ['notsignale-auf-see', 'nicht-pyrotechnische-notsignale'], en: ['distress-signals-at-sea', 'non-pyrotechnic-distress-signals'] },
  { catalog: 'see', n: 125, de: ['peilung-kollisionskurs-cpa-erklaert', 'die-goldene-regel-gleichbleibende-peilung-bedeutet-kollisionsgefahr'], en: ['bearing-collision-course-cpa-explained', 'the-golden-rule-a-constant-bearing-means-risk-of-collision'] },
  { catalog: 'basis', n: 2, de: ['promillegrenze-boot', 'die-05-promille-grenze-auf-dem-wasser'], en: ['blood-alcohol-limit-boat', 'the-05-per-mille-limit-on-the-water'] },
  { catalog: 'basis', n: 67, de: ['rettungsweste-auftriebsklassen', 'pflege-und-wartung'], en: ['life-jacket-buoyancy-classes', 'maintenance-checklist'] },
  { catalog: 'basis', n: 39, de: ['richtig-ankern-grundlagen-ankerarten-fehler', 'das-ankermanöver-schritt-für-schritt'], en: ['anchoring-basics-anchor-types-mistakes', 'the-anchoring-manoeuvre-step-by-step'] },
  { catalog: 'basis', n: 41, de: ['ruderlage-drehkreis-bremsweg-manoevrierverhalten', 'der-radeffekt'], en: ['rudder-turning-circle-stopping-distance-boat-handling', 'prop-walk'] },
  { catalog: 'see', n: 116, de: ['schallsignale-sbf-erklaert', 'signale-bei-verminderter-sicht'], en: ['sound-signals-sbf-explained', 'signals-in-restricted-visibility'] },
  { catalog: 'see', n: 96, de: ['schleppverband-besondere-fahrzeuge-erkennen', 'auf-see-die-raute-bei-langen-schleppzügen'], en: ['towing-convoys-special-vessels-day-shapes', 'at-sea-the-diamond-shape-for-long-tows'] },
  { catalog: 'binnen', n: 117, de: ['schleusenfahrt-ablauf-verhalten-sportbootfahrer', 'die-schleusensignale-richtig-lesen'], en: ['navigating-locks-procedure-behavior-boaters', 'reading-the-lock-signals-correctly'] },
  { catalog: 'see', n: 239, de: ['seekarte-lesen-lernen', 'position-bestimmen-breite-länge-und-die-seemeile'], en: ['how-to-read-a-nautical-chart', 'fixing-your-position-latitude-longitude-and-the-nautical-mile'] },
  { catalog: 'see', n: 267, de: ['seewetterbericht-wetterwarnungen-wetterdienste-skipper', 'warnstufen-richtig-einordnen'], en: ['marine-weather-report-warnings-weather-services-for-skippers', 'reading-warning-levels-correctly'] },
  { catalog: 'see', n: 199, de: ['seezeichen-lateralsystem', 'kennungen-das-feuer-lesen'], en: ['sea-marks-lateral-system-explained', 'light-characteristics-reading-the-light'] },
  { catalog: 'binnen', n: 289, de: ['segeln-fuer-einsteiger-kurse-zum-wind-wende-halse', 'trimm-bei-leichtem-und-starkem-wind'], en: ['sailing-for-beginners-points-of-sail-tacking-gybing', 'trim-in-light-and-strong-winds'] },
  { catalog: 'basis', n: 68, de: ['sicherheitsausruestung-sportboot-rettungsinsel-rettungsmittel', 'feuer-an-bord'], en: ['boat-safety-equipment-liferaft-rescue-gear', 'fire-on-board'] },
  { catalog: 'basis', n: 49, de: ['tanken-kraftstoffverbrauch-reichweite-planen', 'sicher-tanken-was-der-fragenkatalog-verlangt'], en: ['refuelling-fuel-consumption-range-planning', 'refuelling-safely-what-the-question-catalogue-requires'] },
  { catalog: 'binnen', n: 252, de: ['ubi-vs-src-funkschein', 'ubi-das-sprechfunkzeugnis-für-die-binnenschifffahrt'], en: ['ubi-vs-src-radio-license', 'ubi-the-vhf-certificate-for-inland-waterways'] },
  { catalog: 'basis', n: 33, de: ['umweltschutz-gewaesserschutz-bootfahren', 'rücksicht-auf-wasservögel-und-wildtiere'], en: ['environmental-protection-boating-water-conservation', 'being-considerate-of-water-birds-and-wildlife'] },
  { catalog: 'see', n: 84, de: ['verhalten-bei-verminderter-sicht-nebel', 'lichterführung-auch-tagsüber'], en: ['how-to-behave-in-restricted-visibility-fog', 'navigation-lights-even-during-the-day'] },
  { catalog: 'see', n: 88, de: ['verkehrstrennungsgebiete-see', 'die-wichtigsten-regeln-kvr-regel-10'], en: ['traffic-separation-schemes-at-sea', 'the-key-rules-colregs-rule-10'] },
  { catalog: 'basis', n: 61, de: ['wellen-sog-haftung', 'die-regel-wellenschlag-vermeiden--620-binschstro'], en: ['boat-wake-wash-liability', 'the-rule-avoid-wake--620-binschstro'] },
  { catalog: 'see', n: 268, de: ['wetterkunde-beaufort', 'die-beaufort-skala'], en: ['weather-beaufort-scale', 'the-beaufort-scale'] },
];

export function articleQuestion(slug: string, lang: Lang) {
  const ref = ARTICLE_QUESTIONS.find((r) => r[lang][0] === slug);
  return ref && { catalog: ref.catalog, n: ref.n, heading: ref[lang][1] };
}

/**
 * Artikel-HTML hinter dem Abschnitt teilen: vor der nächsten Überschrift
 * (h2/h3). null, wenn es die Überschrift nicht (mehr) gibt.
 */
export function splitAfterSection(html: string, heading: string): [string, string] | null {
  const heads = [...html.matchAll(/<h[23]\b[^>]*\bid="([^"]*)"/g)];
  const i = heads.findIndex((m) => m[1] === heading);
  if (i < 0) return null;
  const cut = heads[i + 1]?.index ?? html.length;
  return [html.slice(0, cut), html.slice(cut)];
}
