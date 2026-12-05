# Internal-Linking-Audit 2026-12-05

Basis: 79 DE + 79 EN Blogartikel. Gezählt wurden Inbound-Links aus anderen Artikeln
(Fließtext) und aus Hub-/Hauptseiten (`src/pages`, Komponenten). Am selben Tag ist bereits
PR #501 gemergt worden: Er hat die 4 seit dem 11-14-Audit erschienenen Artikel angebunden.

## Ausgangslage

Zwei Artikel hatten weiterhin **0 Inbound-Links** (DE + EN), beide stehen seit früheren Audits offen:

| Artikel | offen seit |
|---|---|
| `gewitter-blitzschlag-wasser-verhalten-vorsorge` / `thunderstorms-lightning-on-the-water` | 2026-10-17 |
| `boatpass-jetzt-fuer-iphone-und-ipad` / `boatpass-now-on-iphone-and-ipad` | 2026-11-14 |

## 1. Umgesetzt (DE + EN gespiegelt, 4 Dateien)

| Quelle | Ziel | Anchor (DE / EN) |
|---|---|---|
| `wetterkunde-beaufort` → „Wetterzeichen erkennen" (neuer Punkt Cumulonimbus) | `gewitter-blitzschlag-…` | „Gewitter und Blitzschlag auf dem Wasser" / „thunderstorms and lightning on the water" |
| `sbf-app-vs-bootsschule` → Abschnitt „nur App" | `boatpass-jetzt-fuer-iphone-und-ipad` | „jetzt auch für iPhone und iPad im App Store" / „now also on iPhone and iPad in the App Store" |

SEO-Begründung: `wetterkunde-beaufort` ist der Pillar des Wetter-Clusters. Ein Link aus
dessen Liste der Wetterzeichen verbindet die Gewitter-Seite mit dem Thema, das Google ihr
zuordnen soll. `sbf-app-vs-bootsschule` ist die einzige Seite mit kommerzieller Absicht,
die BoatPass beim Namen nennt. Dort passt der Hinweis auf die iOS-Verfügbarkeit
inhaltlich. Nach der Änderung hat kein Artikel mehr 0 Inbound-Links.

## 2. Offen: Hub-Seiten (höchste Hebelwirkung, nächster Lauf)

Rund 14 Artikel je Sprache haben genau 1 Artikel-Link und **keinen** Hub-Link. Damit sind
sie von der Startseite 3+ Klicks entfernt. Vorschlag: zusätzliche `pg-card`s in den
Themen-Grids (neben „Knoten") der Hubs, mit EN gespiegelt (e2e-Tests zu Linklisten prüfen):

1. `/sbf-binnen/` → `schleusenfahrt-ablauf-verhalten-sportbootfahrer` („Schleusenfahrt"),
   `bruecken-durchfahrtshoehen-binnengewaesser` („Brückendurchfahrtshöhen"),
   `schleppverband-besondere-fahrzeuge-erkennen` („Schleppverbände und Sonderfahrzeuge erkennen")
2. `/sbf-see/` → `verkehrstrennungsgebiete-see` („Verkehrstrennungsgebiete"),
   `betonnung-nordsee-ostsee-unterschiede` („Betonnung an Nord- und Ostsee"),
   `nachtfahrt-sportboot` („Nachtfahrt: Lichterführung lesen")
3. `/fuehrerscheine/` oder `/faq/` → `sportbootfuehrerschein-verloren-beschaedigt-ersatz`
   („Führerschein verloren – Ersatz beantragen"),
   `sportbootfuehrerschein-gesundheitliche-einschraenkung-aerztliches-zeugnis`
4. `/sbf-binnen/` + `/sbf-see/` („Nach der Prüfung") → `erste-fahrten-nach-dem-sbf-anfaengerfehler`,
   `ruderlage-drehkreis-bremsweg-manoevrierverhalten`, `tanken-kraftstoffverbrauch-reichweite-planen`
5. Seewetter-Artikel: `seewetterbericht-wetterwarnungen-…` → Gewitter-Artikel im Abschnitt
   „Wetterwarnungen für Binnenreviere" (zweiter Inbound-Link)

Strukturell weiterhin offen (aus 11-14): Pflichtschritt im Blog-Autopiloten
„1 Fließtext-Link + Hub-Eintrag pro neuem Artikel".
