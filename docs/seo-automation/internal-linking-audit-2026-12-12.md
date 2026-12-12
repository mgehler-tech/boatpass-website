# Internal-Linking-Audit 2026-12-12

Basis: 80 DE + 80 EN Blogartikel. Gezählt wurden Inbound-Links aus anderen Artikeln
(Fließtext) und aus Hub-/Hauptseiten (`src/pages`, Komponenten, `src/data`, `src/i18n`).
Seit dem 12-05-Audit umgesetzt: Vorschlag 2 (PR #511, VTG/Betonnung/Nachtfahrt am SBF-See-Hub),
Schleuse + Brücken am SBF-Binnen-Hub (PR #505).

## Ausgangslage

- **1 neuer verwaister Artikel (0 Inbound-Links):** `festmacherleinen-fender-leinenfuehrung` /
  `mooring-lines-fenders-securing-a-boat` (erschienen 2026-12-10).
- **Kernthemen ohne Hub-Link:** `lichterfuehrung-erklaert` (13 Artikel-Links) und
  `schallsignale-sbf-erklaert` (9) – zwei der prüfungsrelevantesten Themen – wurden von keiner
  Hub-Seite verlinkt. Gleiches im EN-Spiegel.
- Weiterhin 34 Artikel je Sprache ohne Hub-Link (Liste via Audit-Skript, s. u.).

## 1. Umgesetzt (DE + EN gespiegelt, 8 Dateien)

| Quelle | Ziel | Anchor (DE / EN) |
|---|---|---|
| `anlegen-ablegen-hafenmanoever` → „Fender richtig einsetzen" | `festmacherleinen-fender-leinenfuehrung` | „Festmacherleinen, Fendern und Leinenführung" / „mooring lines, fenders and line handling" |
| `schleusenfahrt-ablauf-…` → Abschnitt Leinen in der Kammer | `festmacherleinen-fender-leinenfuehrung` | „Festmacherleinen, Fender und Leinenführung" / „mooring lines, fenders and line handling" |
| `/sbf-binnen/` + `/en/sbf-inland/` (Intro) | `lichterfuehrung-erklaert`, `schallsignale-sbf-erklaert` | „Lichterführung auf dem Wasser", „Schallsignale im SBF" / „navigation lights on the water", „sound signals in the SBF" |
| `/sbf-see/` + `/en/sbf-coastal/` (Intro) | dieselben | „Lichterführung", „Schallsignalen" / „navigation lights", „sound signals" |

SEO-Begründung: Der Festmacher-Artikel hängt thematisch direkt an An-/Ablegen und Schleuse;
beide sind gut verlinkt und geben ihm sofort zwei kontextuelle Pfade. Lichter und Schallsignale
sind die stärksten Spokes im Prüfungs-Cluster – ein Link direkt aus den beiden Pillar-Seiten
bringt sie auf 2 Klicks von der Startseite und bestätigt Google die Pillar→Spoke-Zuordnung.

## 2. Offen / Empfehlungen (nach Hebel)

1. **Fragen-Themenseiten → Ratgeber (strukturell, höchster Hebel).** Die 20+
   Themenseiten (`/sbf-binnen-pruefungsfragen/<thema>/`, `/sbf-see-pruefungsfragen/<thema>/`,
   Basis, EN) verlinken auf keinen einzigen Blogartikel. Vorschlag: Feld `guides: string[]`
   im `Topic`-Typ (`src/data/catalog/index.ts`) und ein Block „Passende Ratgeber" im
   `[thema].astro`-Template, z. B.
   - `schallsignale-und-notsignale` / `schallsignale-verminderte-sicht` → Schallsignale, Notsignale, Nebel
   - `lichter-und-sichtzeichen` / `lichter-und-signalkoerper` → Lichterführung, Nachtfahrt, Schleppverband
   - `tafelzeichen-bruecken-schleusen` → Schleusenfahrt, Brückendurchfahrtshöhen, Festmacherleinen
   - `motor-und-tanken` → Tanken & Reichweite, Außenborder-Wartung
   - `sicherheit-gas-brand-notfall` → Sicherheitsausrüstung, Erste Hilfe, FKN/Pyrotechnik
   - `wetter-umwelt-sicherheit` → Wetterkunde Beaufort, Gewitter, Umweltschutz
   - `recht-fuehrerschein-wassersport` → Wasserski/Wakeboard, Bootskennzeichen, Promille, Bußgelder
   - `ausweichregeln-verkehrstrennung` → Verkehrstrennungsgebiete, Peilung/CPA
2. **`/sbf-binnen/` Card „Praktische Manöver"** → Titel als `pg-card-link` auf
   `anlegen-ablegen-hafenmanoever` (gleiches Muster wie „Knoten"), Text um Ruderlage/Drehkreis
   (`ruderlage-drehkreis-bremsweg-manoevrierverhalten`) ergänzen.
3. **`/fuehrerscheine/` bzw. `/faq/`** → `sportbootfuehrerschein-verloren-beschaedigt-ersatz`,
   `…-gesundheitliche-einschraenkung-aerztliches-zeugnis`, `sportbootfuehrerschein-reform-2026`
   (offen seit 12-05, Punkt 3).
4. **„Nach der Prüfung"-Pfad** (offen seit 12-05, Punkt 4): `erste-fahrten-nach-dem-sbf-…`,
   `tanken-…`, `hund-und-kinder-an-bord-sicherheit`, `wellen-sog-haftung` haben je nur 1 Artikel-Link
   und keinen Hub-Link.
5. Weiterhin offen: Pflichtschritt im Blog-Autopiloten „1 Fließtext-Link + Hub-Eintrag pro neuem
   Artikel" – der neue Festmacher-Artikel ist erneut verwaist erschienen.
