/**
 * Zentrale Datenquelle für den Anbietervergleich auf den App-Landingpages.
 *
 * Alle fünf Vergleichsseiten (Hub, SBF See, SBF Binnen, Funkschein, kostenlos)
 * lesen ausschließlich hier. Keine Zahl darf in einer .astro-Datei stehen –
 * sonst driften die Seiten bei der nächsten Preisänderung auseinander.
 *
 * Stand der Erhebung: siehe DATA_AS_OF. Quellen: Google Play (hl=de, gl=de),
 * App Store Deutschland (iTunes-Lookup, country=de) und Anbieter-Websites.
 *
 * Auswahl (SELECTION_NOTE): Lern-Apps für SBF See oder SBF Binnen mit mindestens
 * 500 Bewertungen in einem Store (Varianten derselben App zählen einmal, Stand
 * DATA_AS_OF), dazu Sailbyte (einziges Abo-Modell) und Bootsprüfung von PriorApps
 * (vorn bei der Suche nach „Bootsführerschein App"). Reine Funk-, SKS- und
 * Bodensee-Apps gehören nicht zur Auswahl.
 */

import { ALL_PRODUCTS, APP_STORE_URL, PLAY_STORE_URL, maxPrice, minPrice } from './stores';

export interface AppRating {
  score: number;
  ratings: number;
}

export type LicenseKey =
  | 'sbf-see'
  | 'sbf-binnen'
  | 'ubi'
  | 'src'
  | 'lrc'
  | 'sks'
  | 'bsp'
  | 'fkn';

export const LICENSE_LABELS: Record<LicenseKey, { de: string; en: string }> = {
  'sbf-see': { de: 'SBF See', en: 'SBF See (coastal)' },
  'sbf-binnen': { de: 'SBF Binnen', en: 'SBF Binnen (inland)' },
  ubi: { de: 'UBI', en: 'UBI' },
  src: { de: 'SRC', en: 'SRC' },
  lrc: { de: 'LRC', en: 'LRC' },
  sks: { de: 'SKS', en: 'SKS' },
  bsp: { de: 'Bodenseeschifferpatent', en: 'Lake Constance licence' },
  fkn: { de: 'FKN (Pyroschein)', en: 'FKN (pyrotechnics)' },
};

/** 'free' = dauerhaft kostenlos, 'freemium-onetime' = gratis + Einmalkauf, 'freemium-sub' = gratis + Abo,
 *  'course' = App ist Teil eines bezahlten Kurses */
export type PricingModel = 'free' | 'freemium-onetime' | 'freemium-sub' | 'course';

export interface LearningApp {
  id: string;
  name: string;
  vendor: string;
  playUrl: string | null;
  appStoreUrl: string | null;
  website: string | null;
  /** Play-Store-Bewertung, null wenn nicht erhoben */
  rating: number | null;
  ratingCount: number | null;
  /** App-Store-Bewertung (Deutschland), null wenn keine App oder keine Bewertungen */
  iosRating?: number | null;
  iosRatingCount?: number | null;
  /** Play-Store-Downloadklasse, z. B. '100.000+' */
  downloads: string | null;
  licenses: LicenseKey[];
  pricingModel: PricingModel;
  /** Kurzform für die Tabellenspalte „Preis" */
  price: { de: string; en: string };
  /** Einstiegspreis in Euro für die strukturierten Daten, nur wenn „Preis" keinen
   *  Gratis-Umfang nennt. Muss zum sichtbaren „ab"-Preis in `price` passen. */
  priceFrom?: string;
  /** true = alle Scheine in einer App, false = pro Schein eine eigene App */
  singleApp: boolean;
  offline: boolean | 'partial' | null;
  examSimulation: boolean | null;
  /** Optionaler Hinweis zur Bewertung, z. B. bei mehreren Apps je Anbieter */
  ratingNote?: { de: string; en: string };
  /** Unsere eigene App – löst den Transparenzhinweis aus */
  isOwn: boolean;
  summary: { de: string; en: string };
  bestFor: { de: string; en: string };
}

/** Stand der Wettbewerbsdaten. Wird auf allen Vergleichsseiten sichtbar ausgegeben. */
export const DATA_AS_OF = '2026-10-23';
export const DATA_AS_OF_LABEL = { de: '23. Oktober 2026', en: '23 October 2026' };

/** Nach welchem Kriterium die Apps ausgewählt sind – wird unter jeder Tabelle ausgegeben. */
export const SELECTION_NOTE = {
  de: 'Auswahl: Lern-Apps für SBF See oder SBF Binnen mit mindestens 500 Bewertungen in einem Store (Varianten derselben App zählen einmal), ohne reine Funk-, SKS- und Bodensee-Apps. Dazu kommen Sailbyte als einziges Abo-Modell im Vergleich und Bootsprüfung (PriorApps), das bei der Suche nach „Bootsführerschein App" vorn steht.',
  en: 'Selection: learning apps for SBF See or SBF Binnen with at least 500 ratings in one store (variants of the same app count once), without apps that only cover radio, SKS or Lake Constance. On top of that come Sailbyte as the only subscription model in this comparison and Bootsprüfung (PriorApps), which ranks at the top for "Bootsführerschein App".',
};

/** „Welche passt zu dir?" auf den Vergleichsseiten: Bedarf → App. Eine Zeile
 * erscheint nur, wenn mindestens eine ihrer Apps auf der Seite verglichen wird. */
export const APP_PICKS: { ids: string[]; need: { de: string; en: string }; label: { de: string; en: string } }[] = [
  { ids: ['boatpass'], need: { de: 'Mehrere Scheine in einer App, ohne Abo', en: 'Several licences in one app, no subscription' }, label: { de: 'BoatPass', en: 'BoatPass' } },
  { ids: ['wimmer-binnen', 'wimmer-see'], need: { de: 'Komplett kostenlos, nur für Android', en: 'Completely free, Android only' }, label: { de: 'Apps von Matthias Wimmer', en: 'Apps by Matthias Wimmer' } },
  { ids: ['bootspruefung'], need: { de: 'Viele Scheine und begleitender Onlinekurs', en: 'Many licences plus an online course' }, label: { de: 'Bootspruefung.de', en: 'Bootspruefung.de' } },
  { ids: ['goritz-binnen', 'goritz-see'], need: { de: 'Einen Schein mit Karteikasten lernen', en: 'One licence with flashcard boxes' }, label: { de: 'Apps von Ralf Goritz', en: 'Apps by Ralf Goritz' } },
  { ids: ['bootsschule1'], need: { de: 'Theorie und Praxis als Paket buchen', en: 'Book theory and practice as a package' }, label: { de: 'Bootsschule1', en: 'Bootsschule1' } },
  { ids: ['sbf-fragen'], need: { de: 'Nur Differenzfragen zu einem weiteren Schein', en: 'Only the extra questions for a further licence' }, label: { de: 'SBF-Fragen', en: 'SBF-Fragen' } },
];

/** Alphabetisch nach Name sortiert – BoatPass steht bewusst nicht an erster Stelle. */
export const LEARNING_APPS: LearningApp[] = [
  {
    id: 'boatpass',
    name: 'BoatPass',
    vendor: 'BoatPass',
    playUrl: PLAY_STORE_URL,
    appStoreUrl: APP_STORE_URL,
    website: 'https://boatpass.de/',
    rating: 4.97,
    ratingCount: 37,
    iosRating: 5.0,
    iosRatingCount: 26,
    downloads: '100+',
    licenses: ['sbf-see', 'sbf-binnen', 'ubi', 'src', 'lrc'],
    pricingModel: 'freemium-onetime',
    // Spanne über beide Stores (Einzelkatalog bis Paket), siehe src/data/stores.ts.
    price: {
      de: `0 € / ${minPrice(ALL_PRODUCTS, 'de').replace(' €', '')}–${maxPrice(ALL_PRODUCTS, 'de')} einmalig`,
      en: `€0 / ${minPrice(ALL_PRODUCTS, 'en')}–${maxPrice(ALL_PRODUCTS, 'en').replace('€', '')} one-off`,
    },
    singleApp: true,
    offline: true,
    examSimulation: true,
    isOwn: true,
    summary: {
      de: 'Deckt fünf Scheine – SBF See, SBF Binnen, UBI, SRC und LRC – in einer einzigen App ab. Freischaltung je Katalog per Einmalkauf, kein Abo. Mit Prüfungssimulation, Fehlertraining und Fortschritt nach Kategorie. Jung am Markt und entsprechend wenig bewertet.',
      en: 'Covers five licences – SBF See, SBF Binnen, UBI, SRC and LRC – in a single app. Each catalogue unlocks via one-off purchase, no subscription. Includes exam simulation, mistake training and per-category progress. New to the market and accordingly few ratings.',
    },
    bestFor: {
      de: 'Wer mehrere Scheine macht und kein Abo will.',
      en: 'Anyone taking several licences who does not want a subscription.',
    },
  },
  {
    id: 'bootspruefung',
    name: 'Bootspruefung.de',
    vendor: 'Bootspruefung.de',
    playUrl: 'https://play.google.com/store/apps/details?id=de.sbfbinnen.app',
    appStoreUrl: 'https://apps.apple.com/de/app/bootspruefung-de/id1118642913',
    website: 'https://www.bootspruefung.de/',
    rating: 4.9,
    ratingCount: 9036,
    iosRating: 4.88,
    iosRatingCount: 18468,
    downloads: '100.000+',
    licenses: ['sbf-see', 'sbf-binnen', 'bsp', 'ubi', 'src', 'lrc', 'fkn'],
    pricingModel: 'freemium-onetime',
    price: { de: 'Fragen gratis, Pro ab 18,90 € je Schein', en: 'Questions free, Pro from €18.90 per licence' },
    singleApp: true,
    offline: 'partial',
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Der Platzhirsch: seit 2013 am Markt, nach eigenen Angaben über 800.000 Kunden und mit rund 27.000 Store-Bewertungen die am meisten bewertete App im Vergleich. Alle amtlichen Prüfungsfragen sind kostenlos nutzbar; Theorietexte, vollständige Offline-Nutzung und PDF-Downloads stecken in der Pro-Version. Der Lernfortschritt synchronisiert mit dem Onlinekurs der Website.',
      en: 'The market leader: on sale since 2013, over 800,000 customers by its own account and, with around 27,000 store ratings, the most-rated app in this comparison. All official exam questions are free to use; theory texts, full offline use and PDF downloads sit behind Pro. Progress syncs with the website course.',
    },
    bestFor: {
      de: 'Wer viele Scheine und einen begleitenden Onlinekurs will.',
      en: 'Anyone wanting broad licence coverage plus a companion online course.',
    },
  },
  {
    id: 'bootspruefung-app',
    name: 'Bootsprüfung',
    vendor: 'PriorApps GmbH',
    playUrl: 'https://play.google.com/store/apps/details?id=com.priorapps.boot',
    appStoreUrl: 'https://apps.apple.com/de/app/bootspr%C3%BCfung/id6746387873',
    website: 'https://www.bootspruefung.app/',
    rating: 4.55,
    ratingCount: 12,
    iosRating: 4.69,
    iosRatingCount: 36,
    downloads: '1.000+',
    licenses: ['sbf-see', 'sbf-binnen', 'bsp', 'ubi', 'src', 'lrc', 'fkn'],
    pricingModel: 'freemium-onetime',
    price: { de: 'ab 15,99 € einmalig', en: 'from €15.99 one-off' },
    priceFrom: '15.99',
    singleApp: true,
    offline: true,
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Seit April 2026 im App Store, von PriorApps, die auch Lern-Apps für andere Prüfungen anbieten. Deckt SBF See, SBF Binnen, Bodenseeschifferpatent, UBI, SRC, LRC und FKN in einer App ab, mit Prüfungssimulation, Navigationsaufgaben, Knoten, Offline-Modus und einem KI-Tutor. In den Stores bisher wenig bewertet.',
      en: 'On the App Store since April 2026, from PriorApps, which also makes study apps for other exams. Covers SBF See, SBF Binnen, the Lake Constance licence, UBI, SRC, LRC and FKN in one app, with exam simulation, navigation tasks, knots, an offline mode and an AI tutor. Few store ratings so far.',
    },
    bestFor: {
      de: 'Wer mehrere Scheine inklusive Bodensee in einer App lernen und einen KI-Tutor ausprobieren will.',
      en: 'Anyone who wants several licences including Lake Constance in one app and wants to try an AI tutor.',
    },
  },
  {
    id: 'bootsschule1',
    name: 'Bootsschule1',
    vendor: 'Bootsschule1 GmbH & Co. KG',
    playUrl: 'https://play.google.com/store/apps/details?id=de.bootsschule1.app',
    appStoreUrl: 'https://apps.apple.com/de/app/bootsschule1/id6463636573',
    website: 'https://bootsschule1.de/',
    rating: 4.89,
    ratingCount: 1979,
    iosRating: 4.89,
    iosRatingCount: 4680,
    downloads: '10.000+',
    licenses: ['sbf-see', 'sbf-binnen', 'sks', 'bsp', 'ubi', 'src', 'fkn'],
    pricingModel: 'course',
    price: { de: 'Teil des Onlinekurses inkl. Praxis, ab 280 € (Aktionspreis 10/2026)', en: 'Part of the online course incl. practice, from €280 (promo price 10/2026)' },
    priceFrom: '280',
    singleApp: true,
    offline: null,
    examSimulation: null,
    isOwn: false,
    summary: {
      de: 'Die App der Online-Bootsschule Bootsschule1. Sie begleitet den bezahlten Onlinekurs, der Theorie, Praxisausbildung an Partnerstandorten und die Prüfung bündelt; als eigenständige Lern-App für die Theorie ist sie nicht gedacht. Mit rund 6.700 Store-Bewertungen eine der meistbewerteten Apps im Vergleich.',
      en: 'The app of the online boating school Bootsschule1. It accompanies the paid online course, which bundles theory, practical training at partner locations and the exam; it is not meant as a standalone theory app. With around 6,700 store ratings it is one of the most-rated apps in this comparison.',
    },
    bestFor: {
      de: 'Wer Theorie und Praxis als Komplettpaket bei einem Anbieter buchen will.',
      en: 'Anyone who wants to book theory and practice as a complete package from one provider.',
    },
  },
  {
    id: 'sailbyte',
    name: 'Sailbyte',
    vendor: 'Sailbyte',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sbf_binnen_trainer',
    appStoreUrl: 'https://apps.apple.com/de/app/id6809900590',
    website: 'https://sailbyte.de/',
    rating: 4.69,
    ratingCount: 96,
    iosRating: null,
    iosRatingCount: null,
    ratingNote: { de: 'Werte der SBF-Binnen-App; die SBF-See-App hat bei Google Play 4,73 ★ aus 176 Bewertungen', en: 'Figures for the SBF Binnen app; the SBF See app has 4.73 ★ from 176 ratings on Google Play' },
    downloads: '500+',
    licenses: ['sbf-see', 'sbf-binnen', 'sks'],
    pricingModel: 'freemium-sub',
    price: { de: '4,99 € / Monat je App (SKS 6,99 €)', en: '€4.99 / month per app (SKS €6.99)' },
    singleApp: false,
    offline: 'partial',
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Drei getrennte Apps für SBF See, SBF Binnen und SKS mit adaptivem Lernplan, Karteikarten und KI-Feedback. Premium läuft als monatlich kündbares Abo – je Schein ein eigenes. SBF See und Binnen sind offline nutzbar, SKS braucht eine Internetverbindung. Erklärungen zu den Antworten sind laut Anbieter in Arbeit.',
      en: 'Three separate apps for SBF See, SBF Binnen and SKS with an adaptive study plan, flashcards and AI feedback. Premium is a monthly subscription – one per licence. SBF See and Binnen work offline, SKS needs a connection. Answer explanations are announced as coming.',
    },
    bestFor: {
      de: 'Wer genau einen Schein macht und ein Abo akzeptiert.',
      en: 'Anyone taking exactly one licence who accepts a subscription.',
    },
  },
  {
    id: 'goritz-binnen',
    name: 'SBF Binnen',
    vendor: 'Ralf Goritz',
    playUrl: 'https://play.google.com/store/apps/details?id=de.goritz.android.binnen2',
    appStoreUrl: 'https://apps.apple.com/de/app/sbf-binnen/id540303206',
    website: 'https://sbf.goritz.de/',
    rating: 4.86,
    ratingCount: 572,
    iosRating: 4.85,
    iosRatingCount: 5698,
    downloads: '10.000+',
    licenses: ['sbf-binnen'],
    pricingModel: 'freemium-onetime',
    price: { de: 'Gratis-Version + Vollversion per In-App-Kauf', en: 'Free version + full version via in-app purchase' },
    singleApp: false,
    offline: true,
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Die durchdachteste Lernmechanik im Feld: klassische Leitner-Lernboxen wahlweise automatisch oder manuell, dazu ein eigener Modus für unsichere Fragen. Enthält ein Lehrbuch mit Erklärung zu jeder Frage, Multiple-Choice-Tipps, alle Prüfungsknoten und eine Statistik zum Lernfortschritt. Läuft vollständig ohne Internetverbindung.',
      en: 'The most carefully built learning mechanic in this field: classic Leitner boxes either automatic or manual, plus a dedicated mode for questions you are unsure about. Includes a textbook explaining every question, multiple-choice tips, all exam knots and a progress statistic. Runs entirely without an internet connection.',
    },
    bestFor: {
      de: 'Wer den SBF Binnen wirklich verstehen statt auswendig lernen will.',
      en: 'Anyone who wants to understand SBF Binnen rather than memorise it.',
    },
  },
  {
    id: 'goritz-see',
    name: 'SBF See',
    vendor: 'Ralf Goritz',
    playUrl: null,
    appStoreUrl: 'https://apps.apple.com/de/app/sbf-see/id540305397',
    website: 'https://sbf.goritz.de/',
    rating: null,
    ratingCount: null,
    iosRating: 4.85,
    iosRatingCount: 6353,
    downloads: null,
    licenses: ['sbf-see'],
    pricingModel: 'freemium-onetime',
    price: { de: 'Gratis-Version + Vollversion per In-App-Kauf', en: 'Free version + full version via in-app purchase' },
    singleApp: false,
    offline: true,
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Das See-Gegenstück zu Goritz’ SBF-Binnen-App, nur für iPhone und iPad: Leitner-Lernboxen, Modus für unsichere Fragen, Erklärungen zu den Antworten, alle Prüfungsbögen und Animationen zu allen Navigationsaufgaben für Papier- und Digitalkarte. Wer den SBF Binnen schon hat, bekommt nur die noch nötigen Fragen. Eine Variante „inkl. digitaler Karte“ kostet einmalig 29,99 €.',
      en: 'The coastal counterpart to Goritz’s SBF Binnen app, for iPhone and iPad only: Leitner boxes, a mode for uncertain questions, answer explanations, all exam papers and animations for every navigation task on paper and digital charts. If you already hold SBF Binnen, you only get the questions you still need. A variant "incl. digital chart" costs €29.99 one-off.',
    },
    bestFor: {
      de: 'Wer auf dem iPhone die Navigationsaufgaben gründlich üben will.',
      en: 'Anyone who wants to practise the navigation tasks thoroughly on an iPhone.',
    },
  },
  {
    id: 'sbf-fragen',
    name: 'SBF-Fragen',
    vendor: 'Delius Klasing Verlag',
    playUrl: 'https://play.google.com/store/apps/details?id=de.deliusklasing.sbffragen2.app',
    appStoreUrl: 'https://apps.apple.com/de/app/sbf-fragen-bootsf%C3%BChrerschein/id1658976227',
    website: 'https://sbf-fragen.de/',
    rating: 4.69,
    ratingCount: 761,
    iosRating: 4.76,
    iosRatingCount: 5151,
    downloads: '10.000+',
    licenses: ['sbf-see', 'sbf-binnen', 'sks', 'bsp', 'ubi', 'src', 'lrc', 'fkn'],
    pricingModel: 'freemium-onetime',
    price: { de: 'Gratis eingeschränkt + In-App-Kauf je Schein', en: 'Limited free + in-app purchase per licence' },
    singleApp: true,
    offline: true,
    examSimulation: true,
    isOwn: false,
    summary: {
      de: 'Aus dem Delius-Klasing-Verlag, mit Karteikasten-System, Prüfungssimulation nach Original-Bögen, Offline-Lernen und Cloud-Sync über mehrere Geräte. Praktisch: Wer bereits einen Schein besitzt, bekommt nur die tatsächlich noch nötigen Fragen. Die kostenlose Version zeigt nur eine Auswahl des Katalogs.',
      en: 'From publisher Delius Klasing, with a spaced-repetition box, exam simulation on original papers, offline learning and cloud sync across devices. Neat touch: if you already hold a licence, you only get the questions you still need. The free version shows only a subset of the catalogue.',
    },
    bestFor: {
      de: 'Wer schon einen Schein hat und nur die Differenzfragen lernen will.',
      en: 'Anyone who already holds a licence and only needs the remaining questions.',
    },
  },
  {
    id: 'wimmer-binnen',
    name: 'Sportbootführerschein Binnen',
    vendor: 'Matthias Wimmer',
    playUrl: 'https://play.google.com/store/apps/details?id=eu.wimmerinformatik.sbfb',
    appStoreUrl: null,
    website: null,
    rating: 4.9,
    ratingCount: 773,
    downloads: '100.000+',
    licenses: ['sbf-binnen'],
    pricingModel: 'free',
    price: { de: 'Kostenlos', en: 'Free' },
    singleApp: false,
    offline: true,
    examSimulation: null,
    isOwn: false,
    summary: {
      de: 'Vollständig kostenlos, ohne Werbung, ohne Nutzertracking und ohne zusätzliche Berechtigungen. Der komplette amtliche Katalog – Basis-, Binnenerweiterungs- und Segelzusatzfragen – nach dem Karteikasten-Prinzip: Jede Frage muss fünfmal richtig beantwortet werden. Keine Erklärungstexte, kein Schnickschnack.',
      en: 'Completely free, no ads, no user tracking, no extra permissions. The full official catalogue – base, inland and sailing supplement questions – on a spaced-repetition principle: every question must be answered correctly five times. No explanations, no frills.',
    },
    bestFor: {
      de: 'Wer nur den SBF Binnen braucht und keinen Cent ausgeben will.',
      en: 'Anyone who only needs SBF Binnen and wants to spend nothing.',
    },
  },
  {
    id: 'wimmer-see',
    name: 'Sportbootführerschein See 2023',
    vendor: 'Matthias Wimmer',
    playUrl: 'https://play.google.com/store/apps/details?id=eu.wimmerinformatik.sbfs',
    appStoreUrl: null,
    website: null,
    rating: 4.81,
    ratingCount: 704,
    downloads: '100.000+',
    licenses: ['sbf-see'],
    pricingModel: 'free',
    price: { de: 'Kostenlos', en: 'Free' },
    singleApp: false,
    offline: true,
    examSimulation: null,
    isOwn: false,
    summary: {
      de: 'Das See-Pendant zur Binnen-App desselben Entwicklers: komplett kostenlos, werbefrei, ohne In-App-Käufe. Enthält den amtlichen Fragenkatalog SBF See nach dem gleichen Wiederholungsprinzip. Navigationsaufgaben und Kartenarbeit deckt sie nicht ab.',
      en: 'The coastal counterpart to the same developer’s inland app: entirely free, ad-free, no in-app purchases. Contains the official SBF See question catalogue on the same repetition principle. It does not cover navigation tasks or chartwork.',
    },
    bestFor: {
      de: 'Wer nur den SBF See braucht und nichts zahlen möchte.',
      en: 'Anyone who only needs SBF See and does not want to pay.',
    },
  },
];

/** Alle Apps, die den angegebenen Schein abdecken – Reihenfolge bleibt alphabetisch. */
export function appsForLicense(license: LicenseKey): LearningApp[] {
  return LEARNING_APPS.filter((app) => app.licenses.includes(license));
}

/** Apps, die dauerhaft ohne Bezahlung nutzbar sind. */
export function freeApps(): LearningApp[] {
  return LEARNING_APPS.filter((app) => app.pricingModel === 'free');
}

export function appById(id: string): LearningApp {
  const app = LEARNING_APPS.find((a) => a.id === id);
  if (!app) throw new Error(`Unbekannte App-ID: ${id}`);
  return app;
}

/**
 * BoatPass-Rating für die MobileApplication-Schema der Startseite.
 * Manuell gepflegt statt per Live-Scraping (Google liefert Play-Store-Ratings
 * an Datacenter-/CI-IPs wie GitHub Actions nicht zuverlässig aus – Stand DATA_AS_OF).
 */
/**
 * Formatiert einen Rating-Score mit bis zu zwei Nachkommastellen und schneidet
 * überflüssige Nullen ab (4.95 → "4.95", 4.9 → "4.9", 5.0 → "5.0"). Punkt als
 * Dezimaltrennzeichen; für die Anzeige ggf. per replace('.', ',') lokalisieren.
 */
export function formatRating(score: number): string {
  const s = score.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  return s.includes('.') ? s : `${s}.0`;
}

/** Anzeige: immer zwei Nachkommastellen, damit dieselbe Note überall gleich aussieht (5,00). */
export const displayRating = (score: number, lang: 'de' | 'en') => score.toFixed(2).replace('.', lang === 'de' ? ',' : '.');

export function getBoatPassRating(): AppRating | null {
  const app = appById('boatpass');
  if (!app.rating || !app.ratingCount) return null;
  return { score: app.rating, ratings: app.ratingCount };
}

export function getBoatPassIosRating(): AppRating | null {
  const app = appById('boatpass');
  if (!app.iosRating || !app.iosRatingCount) return null;
  return { score: app.iosRating, ratings: app.iosRatingCount };
}

/** Ab so vielen Bewertungen zeigt der Footer die Bewertung eines Stores einzeln.
 *  Eine „5,00 aus 1 Bewertung" wirkt dünner als gar keine Angabe. */
export const MIN_STORE_RATINGS = 10;
export type StoreKey = 'ios' | 'play';

/** Store-Bewertungen für die Anzeige (Footer): nur Stores mit genug Bewertungen, Reihenfolge ios, play. */
export function getBoatPassStoreRatingsForDisplay(): { store: StoreKey; rating: AppRating }[] {
  const all: { store: StoreKey; rating: AppRating | null }[] = [
    { store: 'ios', rating: getBoatPassIosRating() },
    { store: 'play', rating: getBoatPassRating() },
  ];
  return all.filter(
    (r): r is { store: StoreKey; rating: AppRating } => r.rating !== null && r.rating.ratings >= MIN_STORE_RATINGS,
  );
}

/** Beide Stores zusammengefasst: nach Anzahl gewichteter Mittelwert, Summe der Bewertungen. */
function combineRatings(...ratings: (AppRating | null)[]): AppRating | null {
  const present = ratings.filter((r): r is AppRating => r !== null && r.ratings > 0);
  const total = present.reduce((n, r) => n + r.ratings, 0);
  if (total === 0) return null;
  return { score: present.reduce((sum, r) => sum + r.score * r.ratings, 0) / total, ratings: total };
}

function storeRatings(app: LearningApp): AppRating | null {
  return combineRatings(
    app.rating && app.ratingCount ? { score: app.rating, ratings: app.ratingCount } : null,
    app.iosRating && app.iosRatingCount ? { score: app.iosRating, ratings: app.iosRatingCount } : null,
  );
}

/** Google Play + App Store zusammen – für Hero und strukturierte Daten. */
export function getBoatPassCombinedRating(): AppRating | null {
  return storeRatings(appById('boatpass'));
}

/**
 * JSON-LD SoftwareApplication für eine App auf den Vergleichsseiten.
 * Bewusst ohne aggregateRating: Google erlaubt keine aus anderen Websites/Stores
 * übernommenen Bewertungen und keine Bewertungen für Listen mehrerer Produkte
 * (Review-Snippet-Richtlinien). Die Bewertungen stehen sichtbar in der Tabelle.
 */
export function softwareApplicationSchema(app: LearningApp, lang: 'de' | 'en') {
  const os = [app.playUrl ? 'Android' : null, app.appStoreUrl ? 'iOS' : null]
    .filter(Boolean)
    .join(', ');

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    applicationCategory: 'EducationalApplication',
    operatingSystem: os,
    ...(app.playUrl || app.appStoreUrl
      ? { downloadUrl: [app.playUrl, app.appStoreUrl].filter(Boolean) }
      : {}),
    ...(app.website ? { url: app.website } : {}),
    author: { '@type': 'Organization', name: app.vendor },
    description: app.summary[lang],
    // Apps mit Gratis-Umfang: 0 €. Sonst der „ab"-Preis als AggregateOffer, damit das
    // Markup keinen Nullpreis behauptet, wo die Seite einen Kaufpreis nennt.
    offers: app.priceFrom
      ? {
          '@type': 'AggregateOffer',
          priceCurrency: 'EUR',
          lowPrice: app.priceFrom,
          description: app.price[lang],
        }
      : {
          '@type': 'Offer',
          priceCurrency: 'EUR',
          price: '0',
          description: app.price[lang],
        },
  };
}
