# Internal-Linking-Audit 2026-12-26

Basis: 83 DE + 83 EN Blogartikel, 288 Seiten im Build. Gezählt wurden Links aus dem gebauten HTML
(`dist/`, ohne Header, Footer und Navigation). Ausgewertet sind auch die GSC-Findings vom 24.12.
Sie zeigen Rankings und Impressionen, aber keinen Indexierungsstatus je URL. Welche Seiten
tatsächlich nicht indexiert sind, lässt sich daraus nicht ablesen.

## Ausgangslage

- Keine Waisen, keine kaputten internen Links. Jeder Artikel ist von der Übersicht seiner
  Sprache verlinkt, also höchstens 2 Klicks von `/` bzw. `/en/` entfernt.
- **Größte Lücke:** Die 18 Themenseiten der Prüfungsfragen und die Basisfragen-Seite
  (je Sprache) verlinkten auf **keinen einzigen** Ratgeber.
- 29 von 83 Artikeln je Sprache hatten außer der Blog-Übersicht keinen Link von einer
  Seite außerhalb des Blogs.
- Der neue Artikel zur Bootsbatterie (24.12.) hatte nur einen Link aus einem anderen Artikel.

## 1. Umgesetzt (DE + EN gespiegelt)

| Quelle | Ziel | Anchor (DE) |
|---|---|---|
| 18 Themenseiten unter `/sbf-binnen-pruefungsfragen/` und `/sbf-see-pruefungsfragen/`, „Weiterführende Seiten" | je 1 bis 3 passende Ratgeber | z. B. „Schallsignale: See und Binnen im Überblick", „Lichterführung auf dem Boot erklärt" |
| `/sbf-basisfragen/` | Ruderlage, Tanken, Sicherheitsausrüstung | „Ruderlage, Radeffekt und Bremsweg" usw. |
| `/blog/boot-startklar-machen-fruehjahr-checkliste-saisonstart/` | Bootsbatterie | „Starterbatterie und Verbraucherbatterie" |
| `/blog/boot-einwintern-checkliste-winterlager/` | Bootsbatterie | „Bootsbatterie und Bordelektrik" |

Zuordnung: `src/data/topic-guides.ts`. Höchstens drei Ratgeber je Thema, damit die Liste bei
sechs Links bleibt (Design-Audit 28.11.). Ein E2E-Test in `catalog-pages.spec.ts` prüft Anzahl
und Ziele.

SEO-Begründung: Frage und Erklärung gehören inhaltlich zusammen. Davon profitieren Artikel mit
vielen Impressionen und wenig Klicks (Stand 24.12.):

| Ziel | Position | Impressionen | Klicks |
|---|--:|--:|--:|
| `/blog/lichterfuehrung-erklaert/` | 14,4 | 1.147 | 2 |
| `/blog/schallsignale-sbf-erklaert/` | 11,3 | 687 | 0 |
| `/blog/bootskennzeichen-registrierungspflicht-sportboot/` | 10,9 | 290 | 1 |
| `/blog/verhalten-bei-verminderter-sicht-nebel/` | 7,8 | 218 | 0 |

Ergebnis: Artikel ohne Link von außerhalb des Blogs **29 → 15** je Sprache.

Hinweis zur Messung: Title und Description von `lichterfuehrung-erklaert` wurden am 24.12.
geändert. Die Wirkung dieser Änderung und der neuen Links lässt sich dort nicht trennen.

## 2. Offen (priorisiert)

1. `/sbf-basisfragen/` oder `/sbf-pruefung-ablauf/` → `/blog/richtig-ankern-grundlagen-ankerarten-fehler/`,
   Anchor „Richtig ankern: Grundlagen und Ankerarten". Position 19,2, Impressionen 374 → 269.
   Auf der Basisfragen-Seite sind die sechs Plätze belegt, also im Fließtext.
2. `/sbf-kosten/` → `/blog/bootsversicherung-sportboote-sinnvoll/`, Anchor „Bootsversicherung:
   was sinnvoll ist". Passt zu den Folgekosten nach dem Schein.
3. `/sbf-see/` → `/blog/sportkuestenschifferschein-sks/`, Anchor „SKS, die nächste Stufe nach
   dem SBF See". Die EN-Fassung steht auf Position 6,4 mit 4,8 % CTR.
4. `/faq/` → `/blog/sportbootfuehrerschein-verloren-beschaedigt-ersatz/`, Anchor „Führerschein
   verloren: Ersatz beantragen". Braucht eine neue FAQ-Frage mit Quelle.
5. `/blog/`: Einstieg „Rund ums eigene Boot" für Frühjahrscheck, Einwintern, Trailern,
   Übernahmecheck und Außenborder. Bindet fünf Artikel auf einmal an, braucht eine
   Designfreigabe.
6. Blog-Autopilot: pro neuem Artikel ein Fließtext-Link aus einem älteren Artikel und, wenn er
   zu einem Prüfungsthema passt, ein Eintrag in `topic-guides.ts` (Vorschlag offen seit 14.11.).
