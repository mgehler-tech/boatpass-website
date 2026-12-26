// Passende Ratgeber je Themenseite der Prüfungsfragen („Weiterführende Seiten“).
// Höchstens drei je Thema: Mit den drei festen Links bleibt die Liste bei sechs
// (Design-Audit 28.11.2026). Nur eintragen, wenn der Artikel die Fragen des
// Themas wirklich erklärt.
import type { CatalogKey, Lang } from './catalog';

interface Guide { slug: Record<Lang, string>; label: Record<Lang, string> }

const g = (de: string, deLabel: string, en: string, enLabel: string): Guide =>
  ({ slug: { de, en }, label: { de: deLabel, en: enLabel } });

const G = {
  kennzeichen: g('bootskennzeichen-registrierungspflicht-sportboot', 'Bootskennzeichen und Registrierungspflicht', 'boat-registration-and-identification-requirements-germany', 'Boat registration and ID marking rules'),
  wasserski: g('wasserskifahren-wakeboarden-regeln-beobachterpflicht', 'Wasserski und Wakeboard: Regeln', 'water-skiing-wakeboarding-rules-observer-duty', 'Water skiing and wakeboarding rules'),
  ps15: g('boot-fahren-ohne-fuehrerschein-15-ps', 'Boot fahren ohne Führerschein: die 15-PS-Regel', 'boating-without-license-15-hp', 'Boating without a licence: the 15-HP rule'),
  fahrwasser: g('fahrwasser-fahrrinne-fahrwassermitte', 'Fahrwasser, Fahrrinne und Fahrwassermitte', 'fairway-channel-mid-channel-where-to-drive', 'Fairway, channel and mid-channel'),
  wellen: g('wellen-sog-haftung', 'Wellenschlag und Sog: Rücksicht und Haftung', 'boat-wake-wash-liability', 'Boat wake, wash and liability'),
  lichter: g('lichterfuehrung-erklaert', 'Lichterführung auf dem Boot erklärt', 'navigation-lights-explained', 'Navigation lights explained'),
  schlepp: g('schleppverband-besondere-fahrzeuge-erkennen', 'Schleppverband und Signalkörper am Tag', 'towing-convoys-special-vessels-day-shapes', 'Towing convoys and day shapes'),
  nacht: g('nachtfahrt-sportboot', 'Nachtfahrt mit dem Sportboot', 'boating-at-night', 'Boating at night'),
  bruecken: g('bruecken-durchfahrtshoehen-binnengewaesser', 'Durchfahrtshöhen an Brücken', 'bridge-clearance-heights-inland-waterways', 'Bridge clearance heights'),
  schleuse: g('schleusenfahrt-ablauf-verhalten-sportbootfahrer', 'Schleusenfahrt: Ablauf und Verhalten', 'navigating-locks-procedure-behavior-boaters', 'Navigating locks: procedure and behaviour'),
  schall: g('schallsignale-sbf-erklaert', 'Schallsignale: See und Binnen im Überblick', 'sound-signals-sbf-explained', 'Sound signals: coastal and inland overview'),
  not: g('notsignale-auf-see', 'Notsignale auf See', 'distress-signals-at-sea', 'Distress signals at sea'),
  ausweichen: g('ausweichregeln-vorfahrt-wasser', 'Ausweichregeln: Wer muss ausweichen?', 'right-of-way-collision-rules', 'Right of way: who has to give way?'),
  peilung: g('peilung-kollisionskurs-cpa-erklaert', 'Peilung und Kollisionskurs erkennen', 'bearing-collision-course-cpa-explained', 'Bearing and collision course'),
  gewitter: g('gewitter-blitzschlag-wasser-verhalten-vorsorge', 'Gewitter und Blitzschlag auf dem Wasser', 'thunderstorms-lightning-on-the-water', 'Thunderstorms and lightning on the water'),
  umwelt: g('umweltschutz-gewaesserschutz-bootfahren', 'Umwelt- und Gewässerschutz beim Bootfahren', 'environmental-protection-boating-water-conservation', 'Environmental protection for boaters'),
  batterie: g('bootsbatterie-bordelektrik-starterbatterie-verbraucherbatterie-landstrom', 'Bootsbatterie, Bordelektrik und Landstrom', 'boat-battery-and-electrics-starter-house-battery-shore-power', 'Boat battery, electrics and shore power'),
  segeln: g('segeln-fuer-einsteiger-kurse-zum-wind-wende-halse', 'Kurse zum Wind, Wende und Halse', 'sailing-for-beginners-points-of-sail-tacking-gybing', 'Points of sail, tacking and gybing'),
  motorsegel: g('motorboot-oder-segelboot-welcher-sbf', 'Motorboot oder Segelboot: Welcher SBF?', 'motorboat-or-sailboat-which-sbf', 'Motorboat or sailboat: which SBF?'),
  kvr: g('kollisionsverhuetungsregeln-kvr-ueberblick', 'Kollisionsverhütungsregeln (KVR) im Überblick', 'colregs-collision-regulations-overview', 'COLREGs (KVR) at a glance'),
  bussgeld: g('bussgelder-verstoesse-wasser', 'Bußgelder und Verstöße auf dem Wasser', 'fines-violations-on-the-water', 'Fines and violations on the water'),
  nebel: g('verhalten-bei-verminderter-sicht-nebel', 'Verhalten bei verminderter Sicht und Nebel', 'how-to-behave-in-restricted-visibility-fog', 'Restricted visibility and fog'),
  vtg: g('verkehrstrennungsgebiete-see', 'Verkehrstrennungsgebiete: Regeln', 'traffic-separation-schemes-at-sea', 'Traffic separation schemes: the rules'),
  seezeichen: g('seezeichen-lateralsystem', 'Seezeichen und Lateralsystem erklärt', 'sea-marks-lateral-system-explained', 'Sea marks and the lateral system'),
  betonnung: g('betonnung-nordsee-ostsee-unterschiede', 'Betonnung in Nord- und Ostsee', 'buoyage-north-sea-vs-baltic-sea', 'Buoyage: North Sea vs. Baltic Sea'),
  seekarte: g('seekarte-lesen-lernen', 'Seekarte lesen lernen', 'how-to-read-a-nautical-chart', 'How to read a nautical chart'),
  kompass: g('kompass-missweisung-deviation-erklaert', 'Kompass, Missweisung und Deviation', 'compass-variation-deviation-explained', 'Compass, variation and deviation'),
  gezeiten: g('gezeiten-zwoelftelregel', 'Gezeiten berechnen mit der Zwölftelregel', 'tides-rule-of-twelfths', 'Calculating tides with the rule of twelfths'),
  beaufort: g('wetterkunde-beaufort', 'Wetterkunde und Beaufort-Skala', 'weather-beaufort-scale', 'Weather and the Beaufort scale'),
  seewetter: g('seewetterbericht-wetterwarnungen-wetterdienste-skipper', 'Seewetterbericht und Wetterwarnungen', 'marine-weather-report-warnings-weather-services-for-skippers', 'Marine weather reports and warnings'),
  mob: g('mann-ueber-bord-manoever', 'Mann-über-Bord-Manöver', 'man-overboard-maneuver', 'Man-overboard manoeuvre'),
  fkn: g('fkn-pyrotechnik-seenotsignalmittel', 'Seenotsignalmittel und FKN', 'fkn-pyrotechnic-distress-signals', 'Flares and the FKN certificate'),
  ruder: g('ruderlage-drehkreis-bremsweg-manoevrierverhalten', 'Ruderlage, Radeffekt und Bremsweg', 'rudder-turning-circle-stopping-distance-boat-handling', 'Rudder, prop walk and stopping distance'),
  tanken: g('tanken-kraftstoffverbrauch-reichweite-planen', 'Sicher tanken und Reichweite planen', 'refuelling-fuel-consumption-range-planning', 'Refuelling safely and planning your range'),
  ausruestung: g('sicherheitsausruestung-sportboot-rettungsinsel-rettungsmittel', 'Sicherheitsausrüstung fürs Sportboot', 'boat-safety-equipment-liferaft-rescue-gear', 'Boat safety equipment'),
};

const BY_TOPIC: Record<Exclude<CatalogKey, 'basis'>, Record<string, Guide[]>> = {
  binnen: {
    recht: [G.kennzeichen, G.wasserski, G.ps15],
    fahrwasser: [G.fahrwasser, G.wellen],
    lichter: [G.lichter, G.schlepp, G.nacht],
    zeichen: [G.bruecken, G.schleuse],
    schall: [G.schall, G.not],
    ausweichen: [G.ausweichen, G.peilung],
    wetter: [G.gewitter, G.umwelt, G.batterie],
    segeln: [G.segeln, G.motorsegel],
  },
  see: {
    recht: [G.kvr, G.bussgeld],
    lichter: [G.lichter, G.schlepp, G.nacht],
    schall: [G.schall, G.nebel],
    ausweichen: [G.ausweichen, G.vtg, G.peilung],
    zeichen: [G.seezeichen, G.betonnung],
    feuer: [G.seezeichen, G.seekarte],
    natur: [G.umwelt],
    navigation: [G.seekarte, G.kompass, G.gezeiten],
    wetter: [G.beaufort, G.seewetter, G.gewitter],
    sicherheit: [G.not, G.mob, G.fkn],
  },
};

const BASIS = [G.ruder, G.tanken, G.ausruestung];

/** Ratgeber-Links einer Themenseite; ohne Thema die der Basisfragen-Seite. */
export function topicGuides(catalog: CatalogKey, topicKey: string | undefined, lang: Lang) {
  const guides = catalog === 'basis' ? BASIS : BY_TOPIC[catalog][topicKey!] ?? [];
  return guides.map((x) => ({ href: `${lang === 'de' ? '/blog/' : '/en/blog/'}${x.slug[lang]}/`, label: x.label[lang] }));
}
