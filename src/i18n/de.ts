import { storePrice, minPrice, formatPrice, bundleSaving, PRICES, ALL_PRODUCTS } from '../data/stores';

// Preise kommen aus src/data/stores.ts (Google-Play-Preise als Standard; wo der App Store
// abweicht, zeigen PlatformPrice.astro bzw. die Preis-Hinweise den passenden Wert).
export const de = {
  nav: {
    blog: 'Alle Artikel',
    faq: 'FAQ',
    about: 'Über uns',
    contact: 'Kontakt',
    getApp: 'App laden',
    // Dritte Gruppe im Ratgeber-Menü (Blog, FAQ)
    practiceGroup: 'Fragen üben',
    practiceMenu: 'Fragen üben',
    practiceRead: 'Mit Lösung lesen',
    practiceTest: 'Prüfung simulieren',
    readGroup: 'Nachlesen',
    // aria-label des Sprachlinks im Header; beginnt mit dem sichtbaren Text
    // „EN", damit der zugängliche Name das Label enthält (WCAG 2.5.3).
    language: 'Sprache',
  },
  hero: {
    // Die H1 nennt den Hauptsuchbegriff und bleibt konstant. Vorher tauschte
    // ein Intervall alle 2,5 s das letzte Wort ("SBF Binnen." / "SBF See." …),
    // wodurch weder "Sportbootführerschein" darin vorkam noch die Überschrift
    // für Screenreader stabil war. Die Rotation sitzt jetzt in `licenses`.
    headline1: 'Dein Weg zum',
    headline2: '',
    // Enthält nach "Sportboot" ein weiches Trennzeichen (U+00AD, unsichtbar).
    // Das Wort ist rund 11 px breit je Schriftgrößen-Pixel und passt ab 1024 px
    // Viewport nicht mehr in die Textspalte. Ohne vorgegebene Trennstelle greift
    // die globale h1-Regel `overflow-wrap: break-word` und trennt mitten im Wort
    // ("Sportbootführersche/in."). `hyphens: auto` genügt nicht, weil es vom
    // Trennwörterbuch des Browsers abhängt, das nicht überall vorhanden ist.
    headlineAccent: 'Sportboot­führerschein.',
    licenses: ['SBF Binnen', 'SBF See', 'UBI', 'SRC', 'LRC'],
    subline: 'Die App mit allen amtlichen Fragen, Erklärung und Prüfungssimulation. 15 Fragen täglich gratis, ohne Account und ohne Abo.',
    cta: 'Kostenlos starten',
    ctaIos: 'Kostenlos im App Store',
    stat1Num: 'Offiziell',
    stat1Label: 'Scheine',
    stat2Num: '3',
    stat2Label: 'Lernmodi',
    stat3Num: 'Kostenlos',
    stat3Label: 'starten',
    phoneGreeting: 'Guten Morgen',
    phonePlanTitle: 'Dein Lernplan',
    phoneCard1: 'Lernen',
    phoneCard1Sub: 'Kategorie wählen',
    phoneCard2: 'Prüfungsmodus',
    phoneCard2Sub: '30 Fragen · 45 Min',
    phoneCard3: 'Fehlertraining',
    phoneCard3Sub: '12 offene Fehler',
  },
  trust: {
    catalog: 'Offizieller Fragenkatalog',
    current: 'Updates bei Katalog-Änderungen',
    oneTime: 'Kostenlos starten – kein Account',
    languages: 'Zweisprachig: DE & EN',
  },
  features: {
    chip: 'Features',
    title: 'Drei Wege zum Bestehen',
    subtitle: 'Lernmodus, Prüfungssimulation und gezieltes Fehlertraining – alles in einer App.',
    learn: {
      title: 'Lernmodus',
      desc: 'Fragen nach Kategorie, Sofortfeedback mit Erklärung. Navigation, Schifffahrtsrecht, Sicherheit, Wetterkunde und mehr.',
    },
    exam: {
      title: 'Prüfungssimulation',
      desc: 'Echte Prüfungsbedingungen: Zeitlimit, Bestehensgrenze, Feedback erst am Ende – genau wie in der echten Prüfung.',
    },
    training: {
      title: 'Fehlertraining',
      desc: 'Trainiere gezielt deine Schwächen – nur falsch beantwortete Fragen. Mit Trefferquote je Kategorie und Lernstatistik siehst du jederzeit, wo du stehst.',
    },
  },
  // Vier echte App-Screens als Produktkarten. Jede Karte trägt einen
  // Nummern-Badge (01–04) und führt vom Titel über die Beschreibung zum
  // Screenshot – die Aufnahme belegt, wovon der Text spricht.
  steps: {
    title: 'Wie du mit BoatPass lernst',
    subtitle: 'Vier klare Schritte bis zur Prüfung – vom ersten Lernblock bis zur sicheren Prüfungssimulation.',
    items: [
      {
        title: 'Jeden Tag starten',
        desc: 'BoatPass zeigt dir direkt, womit du sinnvoll weitermachst – ohne langes Suchen.',
      },
      {
        title: 'Fragen verstehen',
        desc: 'Nicht nur richtig oder falsch: Erklärungen und Merkhilfen machen den Stoff verständlich.',
      },
      {
        title: 'Fortschritt sehen',
        desc: 'Im Logbuch erkennst du auf einen Blick, welche Themen du schon beherrschst.',
      },
      {
        title: 'Prüfung bestehen',
        desc: 'Mit realistischen Prüfungssimulationen und Formkurve weißt du, wann du bereit bist.',
      },
    ],
  },
  founder: {
    title: 'Hi, ich bin Marius.',
    role: 'Gründer & Entwickler von BoatPass',
    intro: 'Ich entwickle BoatPass selbst und pflege die amtlichen ELWIS-Fragen direkt in die App ein. Wenn du mir schreibst, landet deine Nachricht direkt bei mir.',
    chip1: 'Amtliche Fragen',
    chip2: 'Persönlicher Support',
    cta: 'Warum ich BoatPass gebaut habe',
    imageAlt: 'Marius Gehler, Entwickler von BoatPass, am Ruder eines Segelboots',
  },
  pricing: {
    chip: 'Preise',
    title: 'Kostenlos starten. Nur zahlen, was du brauchst.',
    subtitle: 'Teste alle Scheine kostenlos – 15 Fragen täglich über alle Scheine. Kaufe nur, was du wirklich brauchst.',
    available: 'Verfügbar',
    price: storePrice('sbfBinnen', 'android', 'de'),
    ctaFree: 'Kostenlos starten',
    ctaUnlock: 'Vollzugang freischalten',
    ctaStore: 'Im Store öffnen',
    questionsUnit: 'Fragen',
    themesUnit: 'Themengebiete',
    // Free-vs-Paid-Gegenüberstellung – einmal zentral vor den Lizenz-Karten
    freeLabel: 'Kostenlos',
    freeFeatures: ['15 Lernfragen/Tag (alle Scheine)', 'Alle Scheine antestbar'],
    compareFreeSub: 'Ohne Account und ohne Zahlungsdaten',
    comparePaidLabel: 'Vollzugang',
    comparePaidSub: 'Einmal zahlen, kein Abo',
    comparePaidBadge: 'Empfohlen',
    comparePaidPrice: `ab ${minPrice(ALL_PRODUCTS, 'de')} pro Schein`,
    comparePaidFeatures: ['Unbegrenzt lernen statt 15 Fragen am Tag', 'Unbegrenzte Prüfungssimulationen'],
    catalog1Name: 'SBF Binnen',
    catalog1Tagline: 'Der Einstiegsschein für Binnengewässer',
    catalog1Questions: '300',
    // 8, nicht 7: Die 300 Fragen sind der Katalog inkl. Segel-Geltungsbereich
    // (253 Motor + 47 Segel). Dazu gehören 8 Kategorien – "Segeln" ist die achte.
    // 7 Kategorien gelten nur für den Umfang ohne Segeln, dann sind es 253 Fragen.
    catalog1Themes: '8',
    catalog1Note: 'Mit Vorkenntnissen lernst du weniger – die App passt sich an',
    catalog2Name: 'SBF See',
    catalog2Desc: 'Der Schein für Küsten- und Seegewässer',
    // Amtlicher Katalog. Die 15 Navigationsaufgaben (135 Teilfragen) zählen extra.
    catalog2Questions: '285',
    catalog2Extra: '+ 15 Navigationsaufgaben',
    catalog2Themes: '7',
    catalog2Highlight: 'inkl. 15 Navigationsaufgaben à 9 Fragen',
    catalog2Note: 'Mit Vorkenntnissen (z.B. SBF Binnen) lernst du weniger',
    catalog3Name: 'UBI Sprechfunk',
    catalog3Desc: 'UKW-Sprechfunkzeugnis Binnen · offizieller Fragenkatalog',
    catalog3Questions: '130',
    catalog3Themes: '5',
    catalog3Highlight: 'Binnenfunk inkl. ATIS',
    ubiPrice: storePrice('ubi', 'android', 'de'),
    lrcName: 'LRC Seefunk',
    lrcDesc: 'Langstreckenfunkzeugnis (Seefunk) · offizieller Fragenkatalog',
    lrcQuestions: '76',
    lrcThemes: '6',
    lrcHighlight: 'Satellitenfunk & Seenot-Englisch',
    lrcPrice: storePrice('lrc', 'android', 'de'),
    srcName: 'SRC Seefunk',
    srcDesc: 'Kurzstreckenzeugnis (Seefunk Küste) · offizieller Fragenkatalog',
    srcQuestions: '180',
    srcThemes: '5',
    srcHighlight: 'DSC-Notrufverfahren (Küste)',
    srcPrice: storePrice('src', 'android', 'de'),
    freeTrialNote: 'Im Tageslimit testbar',
    bundleLabel: 'Spar-Tipp',
    bundleName: 'Binnen + See',
    bundleDesc: 'SBF Binnen + SBF See – beide Scheine in einem Kauf',
    bundlePrice: storePrice('bundleSbf', 'android', 'de'),
    bundleSave: `Spare ${formatPrice(bundleSaving('bundleSbf', ['sbfBinnen', 'sbfSee'], 'android'), 'de')}`,
    bundleCta: 'Paket freischalten',
    soon1: 'Bodenseeschifferpatent',
    soonLabel: 'Bald verfügbar',
    // Redesign der Preis-Sektion (Startseite) – Header, SBF-Karten, Funk, Katalog-Hinweis
    v2Chip: 'Amtliche Fragenkataloge',
    v2Title: 'Wähle deinen Schein',
    v2Subtitle: 'Alle Fragen stammen aus dem amtlichen Katalog in der aktuell gültigen Fassung. Ändert sich der Katalog, kommen die neuen Fragen ohne Zusatzkosten in die App.',
    v2MetaCatalogs: 'Aktuelle Kataloge',
    v2MetaValid: 'Gültig für alle Prüfungen 2026',
    guaranteeTitle: 'Wenn sich der Katalog ändert',
    guaranteeText: 'Dann kommen die neuen Fragen ohne Zusatzkosten in die App.',
    sbfHeading: 'SBF – Sportbootführerscheine',
    cardFeatures: ['Amtlicher Fragenkatalog', 'Erklärung & Merkhilfe zu jeder Frage', 'Prüfungssimulation', 'Offline lernen'],
    bundleFeatures: ['Alles aus Binnen', 'Alles aus See', 'inkl. 15 Navigationsaufgaben', 'Offline lernen'],
    popular: 'Beliebt',
    bundleInclusive: '513 verschiedene Fragen aus beiden Katalogen + 15 Navigationsaufgaben',
    // Mobile-Redesign SBF: Tab-Switch (Binnen/See) + kompakte Einzelkarte + eigenes Bundle
    currentCatalog: 'Aktueller Katalog',
    priceNote: 'einmalig · kein Abo',
    bundleTagline: 'Beide Fragenkataloge, gemeinsame Basisfragen zählen einmal',
    detailsLink: 'Details ansehen',
    bundleStrike: formatPrice((PRICES.sbfBinnen.android ?? 0) + (PRICES.sbfSee.android ?? 0), 'de'),
    bundleChoose: 'Paket holen',
    catalogsLabel: 'Kataloge',
    bundleNote: 'Einmalkauf, kein Abo. Alle Lernfunktionen inklusive.',
    funkHeading: 'Funkscheine',
    funkSubtitle: 'Einzeln oder als Paket – auch ohne Sportbootführerschein.',
    funkMore: 'Mehr erfahren',
    noteTitle: 'Hinweis zu den Katalogdaten',
    sourceTitle: 'Offizielle Quelle',
    // Was in jedem Kauf steckt – einmal zentral statt in jeder Karte wiederholt
    proofText: 'Amtlicher ELWIS-Katalog, Stand 2026 – bei jeder Katalog-Änderung kommt die neue Fassung automatisch.',
    proofCta: 'Alle Kataloge & Quellen ansehen',
    trustPay: 'Sicher bezahlen',
    trustPaySub: 'über Google Play',
    trustRatingSub: 'bei Google',
    trustNoSub: 'Kein Abo',
    trustNoSubSub: 'Einmalkauf je Katalog',
  },
  catalogSources: {
    chip: 'Amtliche Quellen',
    title: 'Womit du lernst, kannst du nachprüfen.',
    intro: 'Für jeden Schein steht hier der amtliche Fragenkatalog, seine gültige Fassung und der direkte Link zur amtlichen Quelle. Prüf es selbst nach.',
    colLicense: 'Schein',
    colCatalog: 'Amtlicher Fragenkatalog',
    colStand: 'Amtliche Fassung',
    colSource: 'Offizielle Quelle',
    sourceCta: 'Amtliche Quelle ansehen',
    singleTitle: 'Womit du hier lernst – die amtliche Quelle',
    binnenCat: 'Fragen- und Antwortenkatalog · Binnenschifffahrtsstraßen',
    binnenStand: 'gültig seit 01.08.2023',
    seeCat: 'Fragen- und Antwortenkatalog · Seeschifffahrtsstraßen',
    seeStand: 'gültig seit 01.08.2023',
    srcCat: 'Fragenkatalog SRC · Seefunk (Küste)',
    srcStand: 'gültig seit 01.10.2018',
    lrcCat: 'Fragenkatalog LRC · Seefunk (weltweit)',
    lrcStand: 'gültig seit 01.02.2024',
    ubiCat: 'Fragenkatalog UBI · UKW-Sprechfunk Binnen',
    ubiStand: 'gültig seit 01.10.2026',
    validityNote: 'Das Datum zeigt, seit wann die jeweilige amtliche Fassung gilt – nicht das Alter der Fragen. Alle hier gelisteten Kataloge sind aktuell maßgeblich. Kommt eine neue Fassung heraus, baue ich sie ohne Zusatzkosten ein.',
    issuerNote: 'Alle Kataloge werden im Auftrag des Bundesverkehrsministeriums bzw. der Wasserstraßen- und Schifffahrtsverwaltung des Bundes veröffentlicht: SBF-, SRC- und LRC-Kataloge über ELWIS, der UBI-Katalog über die Fachstelle ABVT der WSV. Rechtsverbindlich ist allein die Bekanntmachung im Verkehrsblatt.',
    pageStandLabel: 'Stand dieser Übersicht',
    disclaimer: 'Maßgeblich ist immer die amtliche Veröffentlichung – die verlinkten amtlichen Seiten zeigen stets die aktuell gültige Fassung.',
  },
  blog: {
    eyebrow: 'Ratgeber',
    title: 'Tipps & Wissenswertes',
    readMore: 'Weiterlesen',
    allArticles: 'Alle Artikel',
    minRead: 'Min. Lesezeit',
  },
  footer: {
    privacy: 'Datenschutz',
    imprint: 'Impressum',
    terms: 'Nutzungsbedingungen',
    contact: 'Kontakt',
    madeIn: 'Entwickelt in Deutschland',
  },
  // Hell/Dunkel-Umschalter (Footer, mobiles Menü)
  theme: {
    label: 'Darstellung',
    light: 'Hell',
    dark: 'Dunkel',
  },
  faq: {
    title: 'Häufige Fragen',
    subtitle: 'Alles rund um den Sportbootführerschein und die App',
  },
  about: {
    title: 'Über BoatPass',
  },
  contact: {
    title: 'Kontakt',
    name: 'Dein Name',
    email: 'E-Mail-Adresse',
    message: 'Deine Nachricht',
    send: 'Absenden',
    success: 'Nachricht gesendet! Wir melden uns bald.',
  },
  ctaBanner: {
    title: 'Bereit für deine Prüfung?',
    subtitle: '15 Fragen am Tag über alle Scheine, ohne Account und ohne Zahlungsdaten.',
    cta: 'Kostenlos starten',
  },
  blogInlineCta: {
    title: 'Lieber in der App lernen?',
    subtitle: 'Der amtliche Fragenkatalog mit Erklärung zu jeder Antwort, kostenlos zum Testen.',
    cta: 'Kostenlos starten',
    navChart: {
      title: 'Neu: Navigationsaufgaben mit Lagekarte',
      subtitle: 'In der BoatPass-App siehst du vor dem Rechnen, wo im Revier die Aufgabe spielt. Dazu Skizzen für deinen Eintrag und den Lösungsweg zu jeder Teilfrage.',
      cta: 'Kostenlos ausprobieren',
    },
  },
  // Startseite (Art Direction „Logbuch & Instrumente"). Nur Texte, die es in
  // den übrigen Namespaces noch nicht gibt – Überschriften, Preise,
  // Fragenzahlen usw. kommen weiterhin aus hero/steps/founder/pricing/
  // catalogSources, damit keine Zahl doppelt gepflegt wird.
  home: {
    newTab: '(öffnet in neuem Tab)',
    heroData: 'Amtliche Fragenkataloge',
    // Faktenzeile unter dem Button, ein Satz statt vier Häkchen.
    ratingOutOf: 'von 5 Sternen',
    // Einzeilige Bewertung im Hero: „4,96 · 29 Bewertungen · iOS & Android".
    // Quelle immer nennen: Footer und Rezensionen zeigen beide Stores einzeln.
    ratingCountLabel: 'Bewertungen, iOS und Android',
    heroQr: 'Aufs Handy per QR-Code',
    ratingSourcePlay: 'Bewertungen bei Google Play',
    ratingSourceIos: 'Bewertungen im App Store',
    // Haupt-CTA je Gerät (StoreCta): Android, iPhone/iPad, sonst hero.cta.
    ctaPlay: 'Kostenlos bei Google Play',
    phoneAlt: 'BoatPass App – Startbildschirm mit Schein, Fortschritt, Streak und Lernmodi',
    // Schein-Wähler im Hero: Chips wechseln Prüfungsfrage, Foto und Faktenzeile.
    heroPickerLabel: 'Schein wählen',
    // Prüfungsfrage im Hero (HeroQuestion): je Schein eine echte Frage zum Antippen.
    heroQuestionSource: 'Amtliche Frage {n}',
    heroQuestionHint: 'Echte Prüfungsfrage. Tippe auf eine Antwort.',
    heroQuestionCta: 'Kostenlos starten',
    heroQuestionMore: 'Weitere Fragen hier probieren',
    heroQuestionScroll: 'Frage mit Erklärung und Merkhilfe',
    heroQuestions: 'Fragen',
    // Kurz, damit die Faktenzeile einzeilig bleibt (Reihenfolge wie hero.licenses).
    heroNotes: ['Motor und Segel', '+ 15 Navigationsaufgaben', 'Binnenfunk mit ATIS', 'Seefunk mit DSC-Notruf', 'Satelliten- und Seenotfunk'],
    // Konkrete Funktionen je Etappe – alle auf den jeweiligen Screenshots sichtbar.
    journeyChips: [
      ['Plan für heute', 'Lernplan & Prüfungsreife', 'Nach Themen lernen'],
      ['Bildfragen', 'Erklärung & Merkhilfe', 'Navigation mit Karte'],
      ['Logbuch je Thema', 'Knotenkunde'],
      ['Amtliche Bögen', 'Zufallsprüfung & Formkurve', 'Ergebnis nach Bereichen'],
    ],
    // Bedienung des Quiz. Die zehn Fragen selbst stehen wortgleich aus der
    // App in data/quiz-questions.json.
    quiz: {
      label: 'Probier’s aus',
      sourcePrefix: 'Frage aus der App',
      counter: 'Frage {n} von {total}',
      right: 'Richtig!',
      wrong: 'Leider falsch',
      correctIs: 'Richtige Antwort:',
      mnemonicLabel: 'Merkhilfe',
      next: 'Nächste Frage',
      finish: 'Zur Auswertung',
      hint: 'Tippe auf eine Antwort – so erklärt die App jede Frage.',
      resultEyebrow: 'Deine Auswertung',
      resultScore: '{score} von {total} richtig',
      resultHigh: 'Stark – das sitzt schon richtig gut.',
      resultMid: 'Guter Anfang. Mit Erklärungen und Merkhilfen kommt der Rest.',
      resultLow: 'Genau dafür gibt es in der App zu jeder Frage eine Erklärung und eine Merkhilfe.',
      restart: 'Nochmal von vorn',
    },
    reviewsTitle: 'Was Lernende schreiben',
    reviewsIntro: 'Echte Rezensionen aus App Store und Google Play, Wort für Wort übernommen.',
    reviewsAll: 'Alle Bewertungen bei Google Play',
    reviewsAllIos: 'Alle Bewertungen im App Store',
    reviewsListLabel: 'Bewertungen von Lernenden',
    founderPortraitAlt: 'Marius Gehler, Gründer von BoatPass, am Steuerstand eines Motorboots im Hafen',
    founderInsetAlt: 'Marius Gehler am Ruder eines Segelboots auf dem Wasser',
    founderContact: 'Schreib mir',
    freePrice: '0 €',
    fullFrom: 'ab',
    fullPrice: minPrice(ALL_PRODUCTS, 'de'),
    fullUnit: 'pro Schein',
    bundleName: 'Binnen + See',
    funkBundleName: 'Funk-Paket',
    funkBundleTagline: 'UBI + SRC + LRC – alle drei Funkzeugnisse in einem Kauf',
    // Spaltenköpfe der Tarifliste
    colLicence: 'Schein',
    colQuestions: 'Fragen',
    colTopics: 'Themen',
    colPrice: 'Preis',
    once: 'einmalig',
    finderTitle: 'Unsicher, welcher Schein zu dir passt?',
    finderText: 'Drei Fragen, eine klare Empfehlung.',
    finderCta: 'Zum Schein-Finder',
    faqTitle: 'Häufig gestellte Fragen',
    faqMore: 'Alle Fragen & Antworten',
    articlesTitle: 'Tipps & Wissenswertes',
    minRead: 'Min.',
    qrTitle: 'Mit dem Handy scannen',
    qrText: 'Führt dich auf iPhone und Android direkt in den passenden Store.',
    qrAlt: 'QR-Code zur BoatPass-App für iPhone und Android',
  },
} as const;

type Stringify<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
  ? Stringify<U>[]
  : { [K in keyof T]: Stringify<T[K]> };

export type Translations = Stringify<typeof de>;
