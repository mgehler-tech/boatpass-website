# GSC Feedback Loop – Einrichtung

Der Workflow `.github/workflows/gsc-feedback.yml` läuft jeden Donnerstag 05:30 UTC,
holt Search-Console-Daten der letzten 28 Tage (plus Vorperiode) via
`scripts/fetch-gsc-data.mjs` und wertet sie mit `scripts/analyze-gsc-data.mjs`
**deterministisch** aus: Striking-Distance, CTR-Schwächen, Bewegungen und
Themen-Chancen landen in `docs/seo-automation/gsc-findings.md`, der Rohreport als
Workflow-Artefakt (`gsc-report`, 90 Tage). Kein LLM, keine automatischen
Code-Änderungen – die Bewertung und jede Umsetzung passieren manuell, damit der
wöchentliche `git diff` der Findings aussagekräftig bleibt.

Zusätzlich schreibt `scripts/gsc-dashboard-data.mjs` die Datendateien
`docs/seo-automation/dashboard/web_*.json` (Kennzahlen, Wochenverlauf über 16 Monate,
Top-Suchanfragen, Top-Seiten, Änderungen mit Wirkung). Um 08:00 deutscher Zeit setzt die
Claude-Routine „GSC-Umsetzung“ ([Prompt](routine-gsc-umsetzung.md)) eine Verbesserung direkt auf `main` um
und lädt diese Dateien in den Reiter „Website“ des Dashboards
[BoatPass: Finanzen & Marketing](https://claude.ai/artifact/WXfsBwsCnMfCwz2n3Mtwy7).

> Der frühere Analyst-Schritt (Claude Code editiert Titel/Meta und öffnet PRs)
> wurde entfernt: Er brauchte einen bezahlten `ANTHROPIC_API_KEY`, formulierte die
> Findings jede Woche neu (Diff = Rauschen) und hätte laufende CTR-Messungen durch
> ungefragte Title-Änderungen verfälscht.

## Einmalige Einrichtung (Service Account)

1. **Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com)):
   Projekt anlegen oder bestehendes wählen.
2. **API aktivieren:** "Google Search Console API" unter *APIs & Dienste → Bibliothek*.
3. **Service Account anlegen:** *IAM & Verwaltung → Dienstkonten → Erstellen*,
   z. B. `gsc-feedback@<projekt>.iam.gserviceaccount.com`. Keine Projektrollen nötig.
   Aktuell: `gsc-feedback@boatlicense-pro.iam.gserviceaccount.com` im Projekt
   „BoatLicense Pro“ (angelegt 28.11.2026; das ursprüngliche Konto wurde gelöscht).
4. **JSON-Key erzeugen:** Beim Dienstkonto *Schlüssel → Schlüssel hinzufügen → JSON*.
   Datei herunterladen.
5. **In der Search Console freigeben:** [search.google.com/search-console](https://search.google.com/search-console)
   → Property `boatpass.de` → *Einstellungen → Nutzer und Berechtigungen → Nutzer hinzufügen*
   → E-Mail des Dienstkontos, Berechtigung **Eingeschränkt** (reicht zum Lesen der Leistungsdaten, seit 28.11.2026 so im Einsatz).
6. **GitHub Secret setzen:** Repo → *Settings → Secrets and variables → Actions* →
   `GSC_SERVICE_ACCOUNT_JSON` = kompletter Inhalt der JSON-Key-Datei.

Danach den Workflow einmal manuell testen: *Actions → GSC Feedback Loop → Run workflow*.

## Konfiguration

- Property: `GSC_SITE_URL` im Workflow, aktuell `sc-domain:boatpass.de`
  (Domain-Property; für eine URL-Prefix-Property stattdessen `https://boatpass.de/`).
- Datenfenster: 28 Tage, endet 3 Tage vor heute (GSC-Datenverzögerung),
  definiert in `scripts/fetch-gsc-data.mjs`.

## Fehlerbehebung

Schlägt der Lauf fehl, öffnet der Workflow automatisch das Issue
„GSC Feedback Loop schlägt fehl“ (weitere Fehlschläge kommentieren es, der nächste
erfolgreiche Lauf schließt es). Die Ursache steht im Log des Schritts
„Fetch Search-Console-Daten“.

| Fehlermeldung | Ursache | Behebung |
|---|---|---|
| `invalid_grant` – `account not found` | Das Service-Konto aus dem Secret existiert bei Google nicht mehr (Konto oder ganzes Cloud-Projekt gelöscht). So geschehen ab August 2026. | Schritte 1–6 oben komplett neu: Service-Konto anlegen, JSON-Schlüssel erzeugen, in der Search Console als Nutzer hinzufügen, Secret ersetzen. |
| `invalid_grant` – `Invalid JWT Signature` | Der Schlüssel wurde gelöscht/widerrufen, das Konto gibt es noch. | Beim bestehenden Dienstkonto neuen JSON-Schlüssel erzeugen (Schritt 4) und Secret ersetzen (Schritt 6). |
| `403` bei `Analytics-Query` | Das Service-Konto ist nicht (mehr) Nutzer der Property. | Schritt 5: E-Mail des Dienstkontos in der Search Console hinzufügen. |
| `GSC_SERVICE_ACCOUNT_JSON ist nicht gesetzt` | Secret fehlt oder ist leer. | Schritt 6. |
| Schlüsselerzeugung in der Cloud Console gesperrt | Organisationsrichtlinie `iam.disableServiceAccountKeyCreation` (bei neueren Google-Cloud-Organisationen standardmäßig aktiv). | Richtlinie für das Projekt aufheben (Organisationsrichtlinien) oder ein Projekt ohne Organisation verwenden. |

Nach der Behebung: *Actions → GSC Feedback Loop → Run workflow*. Ein erfolgreicher
Lauf committet `docs/seo-automation/gsc-findings.md` mit neuem Datum.
