# boatpass-website – Arbeitsregeln

## Veröffentlichen: direkt auf `main`, keine Pull Requests

Gilt für jede Sitzung, lokal wie in der Cloud, und für alle Routinen.

- Jede Änderung an der Website geht direkt auf `main`. Der Workflow
  `.github/workflows/daily-rebuild.yml` („Build & deploy“) lässt bei jedem Push zuerst alle
  E2E-Tests laufen und veröffentlicht nur, wenn sie grün sind (etwa 8 Minuten). Sind sie
  rot, bleibt die bisherige Version online.
- Keine Pull Requests öffnen, auch nicht als Entwurf.
- Das gilt auch, wenn der gespeicherte Prompt einer Routine noch einen eigenen Branch oder
  einen Pull Request verlangt (z. B. „SEO Optimizer“): trotzdem direkt auf `main`.
- Ablauf: `npm run build` muss grün sein, dann committen, `git pull --rebase origin main`
  und `git push origin HEAD:main`. Wird der Push wegen neuer Commits abgelehnt, erneut
  rebasen und pushen.
- Den Push immer als eigenen, einzelnen Befehl ausführen: `git push origin HEAD:main`.
  Nicht mit Commit, Rebase, `kill` oder Pipes in einem Aufruf verketten. Nie mit `--force`.
- Weil kein PR-Check mehr davorsteht: Bei Änderungen an Layout, Navigation oder
  Store-Links vor dem Push zusätzlich die betroffenen E2E-Tests laufen lassen
  (`npx playwright test <datei>`).
- Nach dem Push prüfen, ob die Änderung live ist:
  `gh api "repos/mgehler-tech/boatpass-website/actions/workflows/daily-rebuild.yml/runs?head_sha=$(git rev-parse HEAD)" --jq '.workflow_runs[0] | .status, .conclusion'`
  Erst bei `success` „live“ melden. Bei `failure` die Ursache beheben und erneut pushen, auch
  wenn der Fehler schon vorher da war, denn er hält jede weitere Änderung auf. Einen Test nur
  ändern, wenn die Seite richtig und der Test veraltet ist, nie überspringen oder abschalten.
  `cancelled` heißt: Ein neuerer Push hat den Lauf ersetzt, dann dessen Lauf prüfen.
- Lehnt der Server den Push auf `main` wegen fehlender Rechte ab (Cloud-Sitzungen dürfen
  manchmal nur ihren eigenen Branch pushen): auf den Branch der Sitzung pushen, keinen PR
  öffnen und im Abschlussbericht „Direkt-Push abgelehnt: <Fehlermeldung>“ melden.

## Gestaltung: erst Varianten zeigen, dann bauen

- Vor einem neuen oder deutlich umgebauten Abschnitt 2–3 klar verschiedene Varianten als
  Screenshots zeigen (375 px, hell und dunkel) und eine empfehlen. Erst die Variante, die
  Marius wählt, geht auf `main`.
- Gilt nicht für Fehlerbehebungen, Textänderungen und Feinschliff (Abstände, Ausrichtung,
  Kontrast) und nicht, wenn Marius das Aussehen schon genau vorgegeben hat.
- Routinen laufen ohne Rückfrage: nur Feinschliff und Fehlerbehebungen, keine Umbauten.
  Größere Ideen gehören in den Abschlussbericht.
