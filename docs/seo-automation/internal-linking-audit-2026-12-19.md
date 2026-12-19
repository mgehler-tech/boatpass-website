# Internal-Linking-Audit 2026-12-19

Basis: 82 DE + 82 EN Blogartikel (Build vom 19.12.). Gezählt wurden Inbound-Links aus dem
gebauten HTML (`dist/`, ohne Header/Footer). Die Blog-Übersicht `/blog/` bzw. `/en/blog/`
verlinkt alle Artikel. Jeder Artikel ist damit höchstens 2 Klicks von der Startseite entfernt,
**echte Waisen gibt es keine**. Seit dem 05.12. sind Hub-Links für 3 SBF-See-Artikel (#511),
für `schleppverband-…` und für `stroemung-tide-…` (4cb2dba) dazugekommen.

## Ausgangslage

| Befund | Artikel |
|---|---|
| Schwächster Artikel: nur **1** kontextueller Inbound-Link (aus `umweltschutz-…`) | `wellen-sog-haftung` / `boat-wake-wash-liability` |
| Weiterhin ohne Hub-Link (Fokus Prüfung/Recht) | `sportbootfuehrerschein-gesundheitliche-einschraenkung-aerztliches-zeugnis`, `sportbootfuehrerschein-verloren-beschaedigt-ersatz`, `sportbootfuehrerschein-reform-2026` |
| Ohne Hub-Link, 3 bis 5 Artikel-Links | rund 30 Ratgeber je Sprache (Praxis/Saison: Ankern, Trailern, Einwintern, Tanken, Ruderlage, Erste Fahrten) |

## 1. Umgesetzt (DE + EN gespiegelt, 6 Dateien)

| Quelle | Ziel | Anchor (DE / EN) |
|---|---|---|
| `/faq/` → „Welche Unterlagen brauche ich für die Prüfungsanmeldung?" | `sportbootfuehrerschein-gesundheitliche-einschraenkung-aerztliches-zeugnis` / `boating-license-with-a-health-condition-medical-certificate` | „ärztliches Zeugnis für Sportbootführerscheinbewerber" / „medical certificate for SBF applicants" |
| `fahrwasser-fahrrinne-fahrwassermitte` → Hochwasser-Regel (Frage 237) | `wellen-sog-haftung` / `boat-wake-wash-liability` | „Wellenschlag des eigenen Boots" / „the wash from your own boat" |
| `bussgelder-verstoesse-wasser` → Abschnitt Geschwindigkeitsbegrenzungen | `wellen-sog-haftung` / `boat-wake-wash-liability` | „Wellenschlag und Sog: Rücksicht und Haftung" / „boat wake, wash and liability" |

SEO-Begründung: `/faq/` ist eine Hauptseite und steht in der Hauptnavigation. Die Antwort nennt
das ärztliche Zeugnis ohnehin, der Link gibt dem Gesundheits-Ratgeber seinen ersten Hub-Link
genau an der Stelle, an der Nutzer danach suchen. Die Inline-Links in FAQ-Antworten sind ein
bestehendes Muster, im FAQPage-Schema wird HTML entfernt. Der Wellenschlag-Artikel kommt von
1 auf 3 kontextuelle Inbound-Links aus zwei thematisch passenden, stärkeren Seiten
(Fahrwasser-Pillar, Bußgeld-Ratgeber mit Haftungsbezug).

Geprüft: `npm run build` grün, `info-pages.spec.ts` (FAQ DE/EN) 15/15 grün.

## 2. Offen: Empfehlungen für den nächsten Lauf (priorisiert)

1. `/faq/` oder `/fuehrerscheine/` → `sportbootfuehrerschein-verloren-beschaedigt-ersatz`
   (Anchor „Führerschein verloren – Ersatz beantragen"). Dafür gibt es noch keine passende
   FAQ-Frage. Eine neue Frage wäre eine inhaltliche Ergänzung und braucht eine Quelle (WSV/DMYV).
2. `/sbf-pruefung-ablauf/` → `sportbootfuehrerschein-reform-2026` („Reform des
   Sportbootführerscheins 2026") im Abschnitt zu Katalog und Prüfung, sobald die Reform-Inhalte
   bestätigt sind.
3. Hubs `/sbf-binnen/` und `/sbf-see/`: Block „Nach der Prüfung" mit `erste-fahrten-nach-dem-sbf-anfaengerfehler`,
   `ruderlage-drehkreis-bremsweg-manoevrierverhalten` und `tanken-kraftstoffverbrauch-reichweite-planen`.
   Die Liste „Weiterführende Artikel" ist auf 6 Einträge begrenzt (Design-Audit 28.11.).
   Deshalb als Inline-Links im Fließtext umsetzen oder einen eigenen Abschnitt mit Designfreigabe anlegen.
4. Saison-Cluster (`boot-startklar-machen-…`, `boot-einwintern-…`, `boot-trailern-slippen`,
   `boots-uebernahmecheck-…`, `aussenborder-basiswartung`): eine Checkliste auf `/blog/` bzw. die
   Startseite (HomeGuide) als Einstieg „Rund ums eigene Boot" würde 5 Artikel auf einmal anbinden.
5. Strukturell weiterhin offen (seit 11-14): Pflichtschritt im Blog-Autopiloten
   „1 Fließtext-Link + Hub-Eintrag pro neuem Artikel".
