/**
 * Amtliche Fragenkataloge je Lizenz – eine Quelle für die Lizenzseiten
 * (CatalogSources).
 *
 * Lizenz-Namen, Stände und Links sind amtlich verifiziert (Stand November 2026).
 * Verlinkt sind die kanonischen ELWIS-Seiten bzw. für den UBI die Seite der
 * ausgebenden Stelle (ABVT der WSV), die stets die gültige Fassung zeigen.
 * Die Texte (Katalog-Bezeichnung, "gültig seit") kommen aus i18n/catalogSources.
 */
import { useTranslations, type Lang } from '../i18n/index';

export type CatalogKey = 'binnen' | 'see' | 'src' | 'lrc' | 'ubi';

export interface CatalogRow {
  key: CatalogKey;
  license: string;
  catalog: string;
  stand: string;
  next?: string;
  url: string;
}

export function catalogRows(lang: Lang): CatalogRow[] {
  const cs = useTranslations(lang).catalogSources;
  return [
    { key: 'binnen', license: 'SBF Binnen', catalog: cs.binnenCat, stand: cs.binnenStand, url: 'https://www.elwis.de/DE/Sportschifffahrt/Sportbootfuehrerscheine/Fragenkatalog-Binnen/Fragenkatalog-Binnen-node.html' },
    { key: 'see', license: 'SBF See', catalog: cs.seeCat, stand: cs.seeStand, url: 'https://www.elwis.de/DE/Sportschifffahrt/Sportbootfuehrerscheine/Fragenkatalog-See/Fragenkatalog-See-node.html' },
    { key: 'src', license: 'SRC', catalog: cs.srcCat, stand: cs.srcStand, url: 'https://www.elwis.de/DE/Schifffahrtsrecht/Sprechfunkzeugnisse/Fragenkatalog-SRC-2018.html' },
    { key: 'lrc', license: 'LRC', catalog: cs.lrcCat, stand: cs.lrcStand, url: 'https://www.elwis.de/DE/Schifffahrtsrecht/Sprechfunkzeugnisse/Fragenkatalog-LRC-2018.html' },
    { key: 'ubi', license: 'UBI', catalog: cs.ubiCat, stand: cs.ubiStand, url: 'https://www.abvt.wsv.de/Webs/WSA/ABVT/DE/UKW-Sprechfunkzeugnisse/UBI_node.html' },
  ];
}

/** Die 72 Basisfragen stehen in beiden SBF-Katalogen und zählen im Paket nur einmal. */
export const SHARED_BASIS_QUESTIONS = 72;

/**
 * "Stand dieser Übersicht" – Datum der letzten Prüfung an den amtlichen Quellen.
 * Bewusst fest eingetragen: ein Build-Datum würde eine Prüfung vortäuschen, die
 * nicht stattgefunden hat. Bei jeder neuen Prüfung hier aktualisieren.
 */
export const CATALOGS_CHECKED = new Date(2026, 10, 30);

export function catalogPageStand(lang: Lang, checked = CATALOGS_CHECKED): string {
  const months = lang === 'de'
    ? ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[checked.getMonth()]} ${checked.getFullYear()}`;
}
