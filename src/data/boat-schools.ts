export interface BoatSchool {
  name: string;
  address: string;
  website: string;
  phone?: string;
  licenses: string[];
}

export interface BoatSchoolCity {
  slug: string;
  name: string;
  /** Englischer Name, wo er abweicht (Munich). Adressen bleiben deutsch. */
  nameEn?: string;
  /** Kurzform für den <title>, wo der volle Name über 60 Zeichen führt (Frankfurt). */
  nameShort?: string;
  state: string;
  /** Englischer Name des Bundeslands, wo er abweicht (Bavaria). */
  stateEn?: string;
  variant: 'coastal' | 'inland' | 'both';
  waterways: { de: string; en: string };
  /** Ersetzt den allgemeinen Satz zur Scheinpflicht, wo er für die Stadt nicht stimmt. */
  licenceNote?: { de: string; en: string };
  intro: { de: string; en: string };
  /** Handgeschriebene Meta-Description (140–155 Zeichen, CTA) – ersetzt das harte Abschneiden von `intro`. */
  metaDescription: { de: string; en: string };
  examInfo: { de: string; en: string };
  mapsQuery: string;
  schools: BoatSchool[];
  faq: { q: { de: string; en: string }; a: { de: string; en: string } }[];
}

export const cities: BoatSchoolCity[] = [
  {
    slug: 'berlin',
    name: 'Berlin',
    state: 'Berlin',
    variant: 'inland',
    waterways: {
      de: 'Spree, Havel, Dahme, Müggelsee, Wannsee und zahlreiche Kanäle',
      en: 'Spree, Havel, Dahme, Müggelsee, Wannsee and numerous canals',
    },
    intro: {
      de: 'Berlin ist eine der wasserreichsten Städte Europas. Über 180 Kilometer Wasserstraßen, Dutzende Seen und ein dichtes Kanalnetz machen die Hauptstadt zu einem erstklassigen Revier für Motorboot- und Segelfahrer. Der Sportbootführerschein Binnen ist hier über 15 PS Pflicht, für Segelboote über 6 m² Segelfläche auf vielen Berliner Gewässern ebenfalls.',
      en: 'Berlin is one of Europe\'s most water-rich cities. Over 180 kilometres of waterways, dozens of lakes and a dense canal network make the capital an excellent area for motorboat and sailing enthusiasts. The inland boat licence is required here for engines above 15 HP and, on many Berlin waters, also for sailing boats with more than 6 m² of sail area.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Berlin machen: Bootsfahrschulen für den SBF Binnen auf Spree, Havel und Wannsee, Prüfungsorte und Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Berlin: boat schools for the SBF Inland on the Spree, Havel and Wannsee, plus exam locations and fees. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen finden regelmäßig beim DMYV und DSV in Berlin statt, unter anderem in Köpenick und Spandau.',
      en: 'Exams are held regularly by the DMYV and DSV in Berlin, including locations in Köpenick and Spandau.',
    },
    mapsQuery: 'Bootsfahrschule Berlin',
    schools: [
      { name: 'Bootsfahrschule Berlin', address: 'An der Havelschanze, 13587 Berlin-Spandau', website: 'https://bootsfahrschule.berlin/', phone: '030 86437089', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
      { name: 'Skili Wassersport Berlin', address: 'Berlin-Spandau', website: 'https://skili.berlin/', licenses: ['SBF Binnen', 'SBF See', 'UBI', 'SRC'] },
      { name: 'Bootsschule Röllinghoff', address: 'Berlin-Köpenick', website: 'https://www.bootsschule-berlin.de/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Bootsschulung Berlin', address: 'Berlin-Köpenick, an der Dahme', website: 'https://bootsschulung.de/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Nautik Bootsfahrschule', address: 'Am Pichelssee 19, 13595 Berlin-Spandau', website: 'https://www.motorbootfuehrerschein-berlin-brandenburg.de/', phone: '030 6920695', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
    ],
    faq: [
      {
        q: { de: 'Wie viele Bootsfahrschulen gibt es in Berlin?', en: 'How many boat schools are there in Berlin?' },
        a: { de: 'Eine amtliche Zahl gibt es nicht. Die Liste auf dieser Seite ist eine Auswahl mit Anbietern in Spandau und Köpenick, kein vollständiges Verzeichnis – weitere findest du bei Google Maps.', en: 'There is no official count. The list on this page is a selection with providers in Spandau and Köpenick, not a complete directory – you can find more on Google Maps.' },
      },
      {
        q: { de: 'Was kostet der Bootsführerschein in Berlin?', en: 'How much does a boat licence cost in Berlin?' },
        a: { de: 'Die Prüfungsgebühren betragen rund 130 € (Binnen) bzw. 148 € (See). Mit Fahrschule und Praxisstunden rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie kannst du mit BoatPass für 9,99 € eigenständig lernen.', en: 'Exam fees are around €130 (inland) or €148 (coastal). Including a school and practical lessons, expect around €500–650 in total, depending on the school. You can study the theory independently with BoatPass for €9.99.' },
      },
      {
        q: { de: 'Welcher Bootsführerschein ist für Berliner Gewässer nötig?', en: 'Which boat licence is needed for Berlin\'s waterways?' },
        a: { de: 'Für Spree, Havel und die Berliner Bundeswasserstraßen brauchst du den SBF Binnen über 15 PS. Auf Strecken wie Wannsee, Tegeler See, Müggelsee und Langem See gilt die Pflicht auch unter Segel (Anlage 8 SpFV). Zwischen Kanzleramtssteg und Oberbaumbrücke dürfen Boote unter 11,04 kW nur mit mindestens 3,69 kW und Führerschein fahren. Wer auch an Nord- oder Ostsee fahren möchte, benötigt zusätzlich den SBF See.', en: 'For the Spree, Havel and Berlin\'s federal waterways you need the SBF Inland licence above 15 HP. On stretches such as Wannsee, Tegeler See, Müggelsee and Langer See it is also mandatory under sail (annex 8 SpFV). Between Kanzleramtssteg and Oberbaumbrücke, boats below 11.04 kW may only pass with at least 3.69 kW and a licence. If you also want to sail on the North or Baltic Sea, you\'ll additionally need the SBF Coastal licence.' },
      },
    ],
  },
  {
    slug: 'hamburg',
    name: 'Hamburg',
    state: 'Hamburg',
    variant: 'both',
    waterways: {
      de: 'Elbe, Alster, Bille, Dove Elbe, Hamburger Hafen und Nordsee-Zugang',
      en: 'Elbe, Alster, Bille, Dove Elbe, Hamburg harbour and North Sea access',
    },
    licenceNote: {
      de: 'In Hamburg treffen Binnen und See aufeinander: Auf der Elbe oberhalb des Hafens brauchst du den SBF Binnen, unterhalb der Hafengrenze (Tinsdal/Finkenwerder) den SBF See. Der Hafen dazwischen hat eine Sonderstellung: Dort gilt Hamburger Hafenrecht, das den Sportbootführerschein ebenfalls verlangt. In der Praxis reichen dort SBF See oder SBF Binnen.',
      en: 'In Hamburg, inland and coastal waters meet: on the Elbe above the harbour you need the SBF Inland, below the harbour limit (Tinsdal/Finkenwerder) the SBF Coastal. The harbour in between has a special status: Hamburg\'s own harbour rules apply there, and they require a boating licence too. In practice, either the SBF Coastal or the SBF Inland is enough.',
    },
    intro: {
      de: 'Hamburg verbindet Binnengewässer und Seefahrt wie kaum eine andere Stadt. Auf der Alster segeln Hunderte Boote, über die Elbe erreicht man direkt die Nordsee. In Hamburgs zahlreichen Bootsfahrschulen kannst du sowohl den SBF Binnen als auch den SBF See machen.',
      en: 'Hamburg connects inland waterways and seafaring like few other cities. Hundreds of boats sail on the Alster, and the Elbe provides direct access to the North Sea. In Hamburg\'s numerous boat schools, you can take both the inland and coastal boat licence.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Hamburg machen: Bootsfahrschulen für SBF Binnen und SBF See, Regeln für Elbe und Alster, Prüfungsorte und Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Hamburg: boat schools for SBF Inland and SBF Coastal, rules for the Elbe, exam locations and fees. Compare schools now.',
    },
    examInfo: {
      de: 'Der DMYV und DSV bieten regelmäßig Prüfungen in Hamburg an, unter anderem am Jungfernstieg und in Hamburg-Harburg.',
      en: 'The DMYV and DSV offer regular exams in Hamburg, including locations at Jungfernstieg and Hamburg-Harburg.',
    },
    mapsQuery: 'Bootsfahrschule Hamburg',
    schools: [
      { name: 'Mobile Bootsfahrschule Hamburg', address: 'Schwarzenbergstr. 95, 21073 Hamburg', website: 'https://www.mobile-bootsfahrschule.de/schulungsort-hamburg/', licenses: ['SBF Binnen', 'SBF See', 'SKS', 'SRC', 'UBI'] },
      { name: 'Yachtschule Meridian', address: 'Hamburg-Rothenburgsort, an den Elbbrücken', website: 'https://yachtschule-meridian.de/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
      { name: 'Sportbootschule Nautilus', address: 'Hamburg', website: 'https://www.sportbootschule-nautilus.de/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
      { name: 'Yachtschule Buhlheller', address: 'Hamburg-Zentrum', website: 'https://buhlheller-yachting.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
    ],
    faq: [
      {
        q: { de: 'Brauche ich in Hamburg den SBF Binnen oder SBF See?', en: 'Do I need the SBF Inland or Coastal licence in Hamburg?' },
        a: { de: 'Auf der Elbe oberhalb des Hamburger Hafens brauchst du den SBF Binnen, ab der unteren Hafengrenze (Tinsdal/Finkenwerder) Richtung Nordsee den SBF See. Auf der Alster ist Motorbetrieb nur mit Erlaubnis möglich, und die gibt es seit 2025 grundsätzlich nur noch für emissionsfreie Boote. Viele Hamburger machen direkt beide Scheine.', en: 'On the Elbe above Hamburg harbour you need the SBF Inland, from the lower harbour limit (Tinsdal/Finkenwerder) towards the North Sea the SBF Coastal. On the Alster, running an engine requires a permit, and since 2025 permits are generally only granted for zero-emission boats. Many people in Hamburg get both licences.' },
      },
      {
        q: { de: 'Was kostet der Bootsführerschein in Hamburg?', en: 'How much does a boat licence cost in Hamburg?' },
        a: { de: 'Die Prüfungsgebühren liegen bei ca. 130–148 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € pro Schein. Die Theorie lernst du mit BoatPass eigenständig für 9,99 € pro Katalog.', en: 'Exam fees are around €130–148. With a school and practical lessons, expect around €500–650 per licence, depending on the school. Study the theory independently with BoatPass for €9.99 per catalogue.' },
      },
    ],
  },
  {
    slug: 'muenchen',
    name: 'München',
    nameEn: 'Munich',
    state: 'Bayern',
    stateEn: 'Bavaria',
    variant: 'inland',
    waterways: {
      de: 'Isar, Ammersee, Starnberger See, Chiemsee, Tegernsee und Bodensee-Nähe',
      en: 'Isar, Ammersee, Starnberger See, Chiemsee, Tegernsee and near Lake Constance',
    },
    licenceNote: {
      de: 'Diese Seen sind bayerische Landesgewässer. Für Sportboote ist dort kein SBF vorgeschrieben, Motorboote mit Verbrennungsmotor sind aber genehmigungspflichtig und in ihrer Zahl begrenzt. Den SBF Binnen brauchst du über 15 PS auf Bundeswasserstraßen wie Donau und Main-Donau-Kanal, auf dem Bodensee das Bodenseeschifferpatent.',
      en: 'These lakes are Bavarian state waters. No SBF is prescribed for recreational boats there, but motorboats with combustion engines require a permit and their number is limited. You need the SBF Inland above 15 HP on federal waterways such as the Danube and the Main-Danube Canal, and the Lake Constance licence on Lake Constance.',
    },
    intro: {
      de: 'München und Oberbayern bieten mit Ammersee, Starnberger See, Chiemsee und Tegernsee einige der schönsten Binnenreviere Deutschlands. Die Isar selbst ist nicht schiffbar. Die Seen sind beliebte Segelreviere, Motorboote mit Verbrennungsmotor sind dort genehmigungspflichtig.',
      en: 'Munich and Upper Bavaria offer some of Germany\'s most beautiful inland waterways with Ammersee, Starnberger See, Chiemsee and Tegernsee. The Isar itself is not navigable. The lakes are popular sailing areas; motorboats with combustion engines require a permit there.',
    },
    metaDescription: {
      de: 'Bootsführerschein in München machen: Bootsfahrschulen für den SBF Binnen, Regeln für Chiemsee und Starnberger See, Kosten und Prüfung. Jetzt vergleichen.',
      en: 'Get your boating licence in Munich: boat schools for the SBF Inland, the rules on Chiemsee and Starnberger See, costs and exams. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen finden regelmäßig in München und Umgebung statt, oft direkt an den Seen (z. B. Ammersee, Starnberger See).',
      en: 'Exams are held regularly in Munich and surrounding areas, often directly at the lakes (e.g. Ammersee, Starnberger See).',
    },
    mapsQuery: 'Bootsfahrschule München',
    schools: [
      { name: 'Motorbootschule München', address: 'München / Starnberg', website: 'https://www.motorbootschule.com/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'ONWATER Bootsschule', address: 'München / Chiemsee', website: 'https://www.onwater.de/standorte/chiemsee', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Weiss-Blau Segelschule', address: 'München', website: 'https://www.weiss-blau.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
    ],
    faq: [
      {
        q: { de: 'Kann ich mit dem Münchner Bootsführerschein auch am Chiemsee fahren?', en: 'Can I use my Munich boat licence on Chiemsee as well?' },
        a: { de: 'Der SBF Binnen gilt auf den Binnenschifffahrtsstraßen des Bundes. Chiemsee, Ammersee und Starnberger See sind Landesgewässer: Dort schreibt Bayern für Sportboote keinen SBF vor, Motorboote mit Verbrennungsmotor brauchen aber eine Genehmigung, und deren Zahl ist begrenzt.', en: 'The SBF Inland is valid on federal inland waterways. Chiemsee, Ammersee and Starnberger See are state waters: Bavaria does not prescribe an SBF for recreational boats there, but motorboats with combustion engines need a permit, and the number of permits is limited.' },
      },
      {
        q: { de: 'Was kostet der Bootsführerschein in München?', en: 'How much does a boat licence cost in Munich?' },
        a: { de: 'Prüfungsgebühren: ca. 130 € (Binnen). Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Spare bei der Theorie mit BoatPass für 9,99 € pro Katalog.', en: 'Exam fees: approx. €130 (inland). With a school and practical lessons, expect around €500–650 in total, depending on the school. Save on theory with BoatPass for €9.99 per catalogue.' },
      },
    ],
  },
  {
    slug: 'koeln',
    name: 'Köln',
    nameEn: 'Cologne',
    state: 'Nordrhein-Westfalen',
    stateEn: 'North Rhine-Westphalia',
    variant: 'inland',
    waterways: {
      de: 'Rhein und seine Häfen',
      en: 'Rhine and its harbours',
    },
    intro: {
      de: 'Der Rhein ist eine der meistbefahrenen Wasserstraßen Europas – und Köln liegt mittendrin. Bootsfahrschulen in Köln bilden auf dem Rhein aus. Der SBF Binnen ist hier über 15 PS Pflicht.',
      en: 'The Rhine is one of Europe\'s busiest waterways – and Cologne sits right in the middle. Boat schools in Cologne train on the Rhine. The inland boat licence is required here above 15 HP.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Köln machen: Bootsfahrschulen für den SBF Binnen auf dem Rhein, dazu Prüfung, amtliche Gebühren und Kontakte. Jetzt vergleichen.',
      en: 'Get your boating licence in Cologne: boat schools for the SBF Inland on the Rhine, plus exams, official fees and contact details. Compare schools now.',
    },
    examInfo: {
      de: 'DMYV- und DSV-Prüfungen finden regelmäßig in Köln und Umgebung statt.',
      en: 'DMYV and DSV exams are held regularly in Cologne and the surrounding area.',
    },
    mapsQuery: 'Bootsfahrschule Köln',
    schools: [
      { name: 'Segeln macht Spaß', address: 'Rheinauhafen, Köln', website: 'https://segeln-macht-spass.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
      { name: 'nautiCLUB Bootsschule', address: 'Köln-Sülz / Rodenkirchen', website: 'https://nauticlub.de/standorte/bootsfuehrerschein-koeln/', licenses: ['SBF Binnen', 'SBF See'] },
    ],
    faq: [
      {
        q: { de: 'Darf ich auf dem Rhein bei Köln ohne Führerschein fahren?', en: 'Can I navigate the Rhine near Cologne without a licence?' },
        a: { de: 'Nur mit Booten bis einschließlich 15 PS (11,03 kW), bei Elektromotoren bis 7,5 kW. Darüber ist der SBF Binnen Pflicht. Der Rhein ist eine stark befahrene Wasserstraße – Erfahrung und Kenntnisse sind hier besonders wichtig.', en: 'Only with boats up to and including 15 HP (11.03 kW), or 7.5 kW with an electric motor. Above that, the SBF Inland licence is required. The Rhine is a heavily trafficked waterway – experience and knowledge are especially important here.' },
      },
      {
        q: { de: 'Was kostet der Bootsführerschein in Köln?', en: 'How much does a boat licence cost in Cologne?' },
        a: { de: 'Prüfungsgebühren: ca. 130 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'duesseldorf',
    name: 'Düsseldorf',
    state: 'Nordrhein-Westfalen',
    stateEn: 'North Rhine-Westphalia',
    variant: 'inland',
    waterways: {
      de: 'Rhein und seine Häfen',
      en: 'Rhine and its harbours',
    },
    intro: {
      de: 'Düsseldorf ist als Standort der boot – der weltweit größten Wassersportmesse – ein Zentrum der Bootsszene. Das Revier für Motorboote ist der Rhein, eine viel befahrene Bundeswasserstraße. Zahlreiche Fahrschulen bereiten hier auf den SBF Binnen vor.',
      en: 'Düsseldorf, home of boot – the world\'s largest water sports fair – is a centre of the boating scene. The area for motorboats is the Rhine, a busy federal waterway. Numerous schools prepare students for the inland boat licence here.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Düsseldorf machen: Bootsfahrschulen für den SBF Binnen am Rhein, dazu Prüfung, amtliche Gebühren und Kontakte. Jetzt vergleichen.',
      en: 'Get your boating licence in Düsseldorf: boat schools for the SBF Inland by the Rhine, with exams, official fees and contacts. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen werden regelmäßig in Düsseldorf angeboten, oft in Verbindung mit Fahrschulen am Rhein.',
      en: 'Exams are offered regularly in Düsseldorf, often in conjunction with boat schools on the Rhine.',
    },
    mapsQuery: 'Bootsfahrschule Düsseldorf',
    schools: [
      { name: 'ONWATER Bootsschule', address: 'Medienhafen, Düsseldorf', website: 'https://www.onwater.de/standorte/d%C3%BCsseldorf', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'nautiCLUB Düsseldorf', address: 'Düsseldorf-Zentrum / Medienhafen', website: 'https://nauticlub.de/standorte/bootsfuehrerschein-duesseldorf/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Bootsschule Bothe', address: 'Düsseldorf', website: 'https://bootsschulebothe.de/bootsfuehrerschein-duesseldorf/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Bootstrainer Düsseldorf', address: 'Düsseldorf', website: 'https://www.bootstrainer.de/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der Bootsführerschein in Düsseldorf?', en: 'How much does a boat licence cost in Düsseldorf?' },
        a: { de: 'Prüfungsgebühren: ca. 130 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130. Including a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'frankfurt',
    name: 'Frankfurt am Main',
    nameShort: 'Frankfurt',
    state: 'Hessen',
    stateEn: 'Hesse',
    variant: 'inland',
    waterways: {
      de: 'Main mit Verbindung zum Rhein und zum Main-Donau-Kanal',
      en: 'Main with connections to the Rhine and the Main-Danube Canal',
    },
    intro: {
      de: 'Frankfurt liegt direkt am Main, der eine der wichtigsten Binnenwasserstraßen Deutschlands ist. Über den Main-Donau-Kanal ist Frankfurt mit einem europaweiten Wasserstraßennetz verbunden. Der SBF Binnen ist hier über 15 PS Pflicht.',
      en: 'Frankfurt sits directly on the Main, one of Germany\'s most important inland waterways. Via the Main-Danube Canal, Frankfurt is connected to a Europe-wide waterway network. The inland boat licence is required here above 15 HP.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Frankfurt am Main machen: Bootsfahrschulen für den SBF Binnen auf dem Main, Prüfung und amtliche Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Frankfurt am Main: boat schools for the SBF Inland on the Main, plus exams and official fees. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen finden regelmäßig in Frankfurt und Umgebung statt.',
      en: 'Exams are held regularly in Frankfurt and the surrounding area.',
    },
    mapsQuery: 'Bootsfahrschule Frankfurt am Main',
    schools: [
      { name: 'Aquafun Bootsschule Frankfurt', address: 'Frankfurt-Fechenheim, am Main', website: 'https://www.aquafun.de/bootsschulen/frankfurt/anfahrt_und_kontakt_bootsschule_frankfurt.jsp?mandnr=01', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Segel-Center Frankfurt', address: 'Frankfurt am Main', website: 'https://www.segel-center-frankfurt.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
      { name: 'Boot-Fahrschulteam', address: 'Frankfurter Westhafen', website: 'https://www.boot-fahrschulteam.com/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Sportbootschule Steiner', address: 'Maintal bei Frankfurt', website: 'https://sportbootschule-steiner.de/bootsfuehrerschein-frankfurt/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der Bootsführerschein in Frankfurt?', en: 'How much does a boat licence cost in Frankfurt?' },
        a: { de: 'Prüfungsgebühren: ca. 130 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'stuttgart',
    name: 'Stuttgart',
    state: 'Baden-Württemberg',
    variant: 'inland',
    waterways: {
      de: 'Neckar, Bodensee in Tagesreichweite',
      en: 'Neckar, Lake Constance within day-trip reach',
    },
    intro: {
      de: 'Stuttgart liegt am Neckar und ist Ausgangspunkt für Touren zum Bodensee – einem der beliebtesten Binnenreviere Deutschlands. Bootsfahrschulen in Stuttgart bieten Kurse für SBF Binnen, oft auch mit Praxisausbildung am Bodensee.',
      en: 'Stuttgart sits on the Neckar and is a starting point for trips to Lake Constance – one of Germany\'s most popular inland waterways. Boat schools in Stuttgart offer inland licence courses, often with practical training at Lake Constance.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Stuttgart machen: Bootsfahrschulen für den SBF Binnen am Neckar, Regeln für den Bodensee, Prüfung und Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Stuttgart: boat schools for the SBF Inland on the Neckar, the rules on Lake Constance, exams and fees. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen werden in Stuttgart und am Bodensee angeboten.',
      en: 'Exams are offered in Stuttgart and at Lake Constance.',
    },
    mapsQuery: 'Bootsfahrschule Stuttgart',
    schools: [
      { name: 'Sportbootschule Kolumbus', address: 'Stuttgart / Bad Cannstatt / Besigheim', website: 'https://www.sportbootschule-kolumbus.de/standorte/bootsfuehrerschein-stuttgart', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
      { name: 'Sportbootschule Atlantik', address: 'Stuttgart / Esslingen / Ludwigsburg', website: 'https://www.sportbootschule-atlantik.de/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Brauche ich für den Bodensee ein extra Patent?', en: 'Do I need a special licence for Lake Constance?' },
        a: { de: 'Ja, für den Bodensee gilt ein eigenes Patentsystem. Über 4,4 kW (6 PS) und unter Segel über 12 m² brauchst du das Bodenseeschifferpatent. Der SBF Binnen allein reicht dort nicht aus.', en: 'Yes, Lake Constance has its own licence system. Above 4.4 kW (6 HP), and under sail above 12 m² of sail area, you need the Bodenseeschifferpatent. The SBF Inland alone is not sufficient there.' },
      },
    ],
  },
  {
    slug: 'kiel',
    name: 'Kiel',
    state: 'Schleswig-Holstein',
    variant: 'coastal',
    waterways: {
      de: 'Kieler Förde, Ostsee, Nord-Ostsee-Kanal und Kieler Bucht',
      en: 'Kiel Fjord, Baltic Sea, Kiel Canal and Kiel Bay',
    },
    intro: {
      de: 'Kiel ist Deutschlands Segelhauptstadt – die Kieler Woche ist das größte Segelevent der Welt. Die Kieler Förde und der Nord-Ostsee-Kanal bieten beste Bedingungen für den SBF See. Zahlreiche Fahrschulen bilden hier für die Küstengewässer aus.',
      en: 'Kiel is Germany\'s sailing capital – Kiel Week is the world\'s largest sailing event. The Kiel Fjord and the Kiel Canal offer ideal conditions for the coastal boat licence. Numerous schools train students for coastal waters here.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Kiel machen: Bootsfahrschulen für den SBF See auf Kieler Förde und Ostsee, dazu Prüfung und amtliche Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Kiel: boat schools for the SBF Coastal on the Kiel Fjord and Baltic Sea, plus exams and official fees. Compare schools now.',
    },
    examInfo: {
      de: 'Der DMYV bietet regelmäßig Prüfungen in Kiel an, sowohl für SBF See als auch für Funkzeugnisse.',
      en: 'The DMYV offers regular exams in Kiel, both for the coastal boat licence and radio certificates.',
    },
    mapsQuery: 'Bootsfahrschule Kiel',
    schools: [
      { name: 'Sportbootschule Mielke', address: 'Kiel', website: 'https://www.sportbootschule-mielke.de/', licenses: ['SBF Binnen', 'SBF See'] },
      { name: 'Ostseewassersport Poseidon', address: 'Kiel', website: 'https://www.ostseewassersport.de/ausbildung-in-kiel/', licenses: ['SBF Binnen', 'SBF See', 'SRC'] },
      { name: 'WSS Zwischen den Meeren', address: 'Kiel', website: 'https://wss-zwischen-den-meeren.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Welchen Führerschein brauche ich für die Kieler Förde?', en: 'Which licence do I need for Kiel Fjord?' },
        a: { de: 'Für die Kieler Förde und die Ostsee brauchst du den SBF See. Viele Fahrschulen in Kiel bieten auch gleich das SRC-Funkzeugnis mit an.', en: 'For Kiel Fjord and the Baltic Sea, you need the SBF Coastal licence. Many boat schools in Kiel also offer the SRC radio certificate as part of their courses.' },
      },
    ],
  },
  {
    slug: 'rostock',
    name: 'Rostock',
    state: 'Mecklenburg-Vorpommern',
    variant: 'coastal',
    waterways: {
      de: 'Ostsee, Unterwarnow und Warnemünde',
      en: 'Baltic Sea, Lower Warnow and Warnemünde',
    },
    intro: {
      de: 'Rostock mit dem Seebad Warnemünde ist das Tor zur Ostsee in Mecklenburg-Vorpommern. Die Stadt bietet ideale Bedingungen für den SBF See: Auch die Unterwarnow bis zur Eisenbahnbrücke Rostock–Stralsund ist Seeschifffahrtsstraße. Eine schiffbare Verbindung zur Mecklenburgischen Seenplatte gibt es nicht.',
      en: 'Rostock with its seaside resort Warnemünde is the gateway to the Baltic Sea in Mecklenburg-Vorpommern. The city offers ideal conditions for the coastal boat licence: the Lower Warnow up to the Rostock–Stralsund railway bridge is also a coastal waterway. There is no navigable connection to the Mecklenburg Lake District.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Rostock machen: Bootsfahrschulen für den SBF See auf Ostsee und Warnow, dazu Prüfungsorte und amtliche Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Rostock: boat schools for the SBF Coastal on the Baltic Sea and Warnow, exam locations and official fees. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen finden regelmäßig in Rostock und Warnemünde statt.',
      en: 'Exams are held regularly in Rostock and Warnemünde.',
    },
    mapsQuery: 'Bootsfahrschule Rostock',
    schools: [
      { name: 'Wasport Bootsfahrschule', address: 'Warnowufer 58, 18057 Rostock', website: 'https://www.wasport.de/', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
      { name: 'Renós Bootsschule / Wasser360', address: 'Rostock-Gehlsdorf', website: 'https://www.wasser360.de/', licenses: ['SBF Binnen', 'SBF See'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der SBF See in Rostock?', en: 'How much does the SBF Coastal cost in Rostock?' },
        a: { de: 'Prüfungsgebühren: ca. 148 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €148. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'bremen',
    name: 'Bremen',
    state: 'Bremen',
    variant: 'both',
    waterways: {
      de: 'Mittelweser, Unterweser, Lesum und Zugang zur Nordsee über Bremerhaven',
      en: 'Middle Weser, Lower Weser, Lesum and North Sea access via Bremerhaven',
    },
    licenceNote: {
      de: 'Die Grenze verläuft mitten durch Bremen: Die Weser unterhalb der Eisenbahnbrücke und die Lesum sind Seeschifffahrtsstraßen, dort brauchst du über 15 PS den SBF See. Für die Mittelweser oberhalb der Brücke gilt der SBF Binnen.',
      en: 'The boundary runs right through Bremen: the Weser below the railway bridge and the Lesum are coastal waterways, where you need the SBF Coastal above 15 HP. For the Middle Weser above the bridge, the SBF Inland applies.',
    },
    intro: {
      de: 'Bremen liegt an der Weser und ist über Bremerhaven direkt mit der Nordsee verbunden. Die Hansestadt bietet Ausbildung für SBF Binnen und SBF See – ideal für alle, die sowohl auf Binnengewässern als auch auf See fahren möchten.',
      en: 'Bremen sits on the Weser and is directly connected to the North Sea via Bremerhaven. The Hanseatic city offers training for both inland and coastal boat licences – ideal for those who want to navigate both inland waters and the sea.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Bremen machen: Bootsfahrschulen für SBF Binnen und SBF See, Regeln für Weser und Lesum, Prüfungsorte und Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Bremen: boat schools for SBF Inland and SBF Coastal, rules for the Weser and Lesum, exam locations and fees. Compare now.',
    },
    examInfo: {
      de: 'Prüfungen werden in Bremen und Bremerhaven angeboten.',
      en: 'Exams are offered in Bremen and Bremerhaven.',
    },
    mapsQuery: 'Bootsfahrschule Bremen',
    schools: [
      { name: 'Bremer Segelschule', address: 'Martinistraße 68, 28195 Bremen', website: 'https://www.bremer-segelschule.de/', phone: '0421 4341485', licenses: ['SBF Binnen', 'SBF See', 'SKS', 'SRC', 'UBI'] },
      { name: 'BOOTSAUSBILDUNG.com', address: 'Bremen', website: 'https://www.bootsausbildung.com/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der Bootsführerschein in Bremen?', en: 'How much does a boat licence cost in Bremen?' },
        a: { de: 'Prüfungsgebühren: ca. 130–148 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130–148. Including a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'hannover',
    name: 'Hannover',
    nameEn: 'Hanover',
    state: 'Niedersachsen',
    stateEn: 'Lower Saxony',
    variant: 'inland',
    waterways: {
      de: 'Mittellandkanal mit Stichkanälen',
      en: 'Mittelland Canal and its branch canals',
    },
    intro: {
      de: 'Hannover liegt am Mittellandkanal – der längsten künstlichen Wasserstraße Deutschlands. Er ist das Revier für den SBF Binnen. Auf dem Steinhuder Meer, Niedersachsens größtem See, sind Boote mit Verbrennungsmotor nicht erlaubt, dort wird gesegelt.',
      en: 'Hanover sits on the Mittelland Canal – Germany\'s longest artificial waterway. It is the area for the inland boat licence. On the Steinhuder Meer, Lower Saxony\'s largest lake, boats with combustion engines are not allowed; it is a sailing lake.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Hannover machen: Bootsfahrschulen für den SBF Binnen am Mittellandkanal, dazu Prüfung und amtliche Gebühren. Jetzt vergleichen.',
      en: 'Get your boating licence in Hanover: boat schools for the SBF Inland on the Mittelland Canal, plus exams and official fees. Compare schools now.',
    },
    examInfo: {
      de: 'Prüfungen finden regelmäßig in Hannover statt.',
      en: 'Exams are held regularly in Hanover.',
    },
    mapsQuery: 'Bootsfahrschule Hannover',
    schools: [
      { name: 'Yachtfahrschule Hannover', address: 'Hannover', website: 'https://www.yachtfahrschule.de/', licenses: ['SBF Binnen', 'SBF See', 'SRC', 'UBI'] },
      { name: 'Bootsfahrschule Yachthafen', address: 'Steinhuder Meer, Hannover Region', website: 'https://www.bootsfahrschule-yachthafen.de/', licenses: ['SBF Binnen', 'SBF See'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der Bootsführerschein in Hannover?', en: 'How much does a boat licence cost in Hanover?' },
        a: { de: 'Prüfungsgebühren: ca. 130 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'dresden',
    name: 'Dresden',
    state: 'Sachsen',
    stateEn: 'Saxony',
    variant: 'inland',
    waterways: {
      de: 'Elbe und Sächsische Schweiz',
      en: 'Elbe and Saxon Switzerland',
    },
    intro: {
      de: 'Dresden liegt an der Elbe und ist Ausgangspunkt für Touren durch die Sächsische Schweiz. Der SBF Binnen ist auf der Elbe über 15 PS Pflicht. Auf den Talsperren der Umgebung gelten eigene Regeln, Verbrennungsmotoren sind dort oft nicht erlaubt.',
      en: 'Dresden sits on the Elbe and is a starting point for tours through Saxon Switzerland. On the Elbe the inland boat licence is required above 15 HP. The surrounding reservoirs have their own rules, and combustion engines are often not allowed there.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Dresden machen: Bootsfahrschulen für den SBF Binnen auf der Elbe, dazu Prüfung, amtliche Gebühren und Kontakte. Jetzt vergleichen.',
      en: 'Get your boating licence in Dresden: boat schools for the SBF Inland on the Elbe, plus exams, official fees and contact details. Compare schools now.',
    },
    examInfo: {
      de: 'DMYV-Prüfungen finden regelmäßig in Dresden statt.',
      en: 'DMYV exams are held regularly in Dresden.',
    },
    mapsQuery: 'Bootsfahrschule Dresden',
    schools: [
      { name: 'Yachtschule Dresden', address: 'Tharandter Str. 45a, 01159 Dresden', website: 'https://www.yachtschule-dresden.de/', phone: '0351 4225550', licenses: ['SBF Binnen', 'SBF See', 'SKS'] },
      { name: 'Bootsschule Dresden', address: 'Malterstraße 27, 01159 Dresden', website: 'https://www.bootsschule-dresden.de/', phone: '0171 3115549', licenses: ['SBF Binnen', 'SBF See', 'SKS', 'SRC', 'UBI'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der Bootsführerschein in Dresden?', en: 'How much does a boat licence cost in Dresden?' },
        a: { de: 'Prüfungsgebühren: ca. 130 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €130. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
  {
    slug: 'luebeck',
    name: 'Lübeck',
    state: 'Schleswig-Holstein',
    variant: 'both',
    waterways: {
      de: 'Trave, Lübecker Bucht, Ostsee und Elbe-Lübeck-Kanal',
      en: 'Trave, Lübeck Bay, Baltic Sea and Elbe-Lübeck Canal',
    },
    licenceNote: {
      de: 'Für die Trave bis zur Eisenbahnhubbrücke in Lübeck, Travemünde und die Ostsee brauchst du über 15 PS den SBF See. Für den Elbe-Lübeck-Kanal und die Trave oberhalb der Hubbrücke gilt der SBF Binnen.',
      en: 'For the Trave up to the railway lift bridge in Lübeck, Travemünde and the Baltic Sea you need the SBF Coastal above 15 HP. For the Elbe-Lübeck Canal and the Trave above the lift bridge, the SBF Inland applies.',
    },
    intro: {
      de: 'Lübeck liegt an der Trave mit direktem Zugang zur Ostsee über Travemünde. Der Elbe-Lübeck-Kanal verbindet die Hansestadt mit dem Binnenwasserstraßennetz. Für Trave und Ostsee brauchst du den SBF See, für den Kanal den SBF Binnen.',
      en: 'Lübeck sits on the Trave with direct access to the Baltic Sea via Travemünde. The Elbe-Lübeck Canal connects the Hanseatic city to the inland waterway network. For the Trave and the Baltic Sea you need the coastal licence, for the canal the inland licence.',
    },
    metaDescription: {
      de: 'Bootsführerschein in Lübeck machen: Bootsfahrschulen für SBF See und SBF Binnen, Regeln für die Trave, Prüfungsorte und Gebühren. Jetzt Schule finden.',
      en: 'Get your boating licence in Lübeck: boat schools for SBF Coastal and SBF Inland, rules for the Trave, exam locations and fees. Find a school now.',
    },
    examInfo: {
      de: 'Prüfungen werden in Lübeck und Travemünde angeboten.',
      en: 'Exams are offered in Lübeck and Travemünde.',
    },
    mapsQuery: 'Bootsfahrschule Lübeck',
    schools: [
      { name: 'Wasserfahrschule Travemünde', address: 'Travemünde, 23570 Lübeck', website: 'http://www.wasserfahrschule-travemuende.de/', phone: '04502 880033', licenses: ['SBF Binnen', 'SBF See', 'SKS', 'SRC'] },
    ],
    faq: [
      {
        q: { de: 'Was kostet der SBF See in Lübeck?', en: 'How much does the SBF Coastal cost in Lübeck?' },
        a: { de: 'Prüfungsgebühren: ca. 148 €. Mit Fahrschule und Praxis rechne je nach Anbieter mit rund 500–650 € insgesamt. Die Theorie lernst du mit BoatPass für 9,99 €.', en: 'Exam fees: approx. €148. With a school and practical lessons, expect around €500–650 in total, depending on the school. Study the theory with BoatPass for €9.99.' },
      },
    ],
  },
];

export function getCityBySlug(slug: string): BoatSchoolCity | undefined {
  return cities.find(c => c.slug === slug);
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
}
