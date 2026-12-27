// „Zu den Scheinen" am Ende eines Artikels: drei Ziele, passend zum Thema.
// Das Thema steht im Dateinamen des Artikels, deutsch wie englisch.
type Lang = 'de' | 'en';
type Key = 'binnen' | 'see' | 'kosten' | 'src' | 'ubi' | 'lrc';

const LINKS: Record<Key, Record<Lang, { href: string; label: string }>> = {
  binnen: { de: { href: '/sbf-binnen/', label: 'SBF Binnen lernen' }, en: { href: '/en/sbf-inland/', label: 'Learn SBF Inland' } },
  see: { de: { href: '/sbf-see/', label: 'SBF See lernen' }, en: { href: '/en/sbf-coastal/', label: 'Learn SBF Coastal' } },
  kosten: { de: { href: '/sbf-kosten/', label: 'Bootsführerschein-Kosten' }, en: { href: '/en/sbf-costs/', label: 'Boating licence costs' } },
  src: { de: { href: '/src/', label: 'SRC Seefunkzeugnis' }, en: { href: '/en/src/', label: 'SRC radio certificate' } },
  ubi: { de: { href: '/ubi/', label: 'UBI Binnenfunk' }, en: { href: '/en/ubi/', label: 'UBI inland radio' } },
  lrc: { de: { href: '/lrc/', label: 'LRC Funkbetriebszeugnis' }, en: { href: '/en/lrc/', label: 'LRC radio certificate' } },
};

const RADIO = /(^|-)(funk|funkschein|seefunk|sprechfunk|funkzeugnis|ubi|src|lrc|radio|vhf)/;
const BOTH = /(^|-)(binnen-vs-see|inland-vs-coastal)/;
// Fahrwasser und Schleppverbände fehlen hier mit Absicht: Sie gelten binnen
// wie auf See, also greift die Vorgabe mit beiden Scheinen.
const INLAND = /(^|-)(binnen|inland|schleuse|lock|bruecken|bridge|bodensee|constance)/;
const SEA = /(^|-)(see($|-)|seekarte|seewetter|seenot|seezeichen|coastal|sea($|-)|ostsee|nordsee|north-sea|baltic|nautical-chart|gezeiten|tides|kursumrechnung|course-conversion|peilung|bearing|kompass|compass|kvr|kollisionsverhuetung|colregs|sks|sportkuesten|verkehrstrennung|traffic-separation|notsignale|distress|betonnung|buoyage|stroemung|currents|marine-weather)/;

export function articleLinks(id: string, lang: Lang) {
  const slug = id.replace(/^(de|en)\//, '').replace(/\.mdx?$/, '');
  const keys: Key[] = RADIO.test(slug) ? ['src', 'ubi', 'lrc']
    : BOTH.test(slug) ? ['binnen', 'see', 'kosten']
    : INLAND.test(slug) ? ['binnen', 'ubi', 'kosten']
    : SEA.test(slug) ? ['see', 'src', 'kosten']
    : ['binnen', 'see', 'kosten'];
  return keys.map((k) => LINKS[k][lang]);
}
