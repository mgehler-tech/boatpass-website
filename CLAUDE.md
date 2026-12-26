# boatpass-website – Arbeitsregeln

## Veröffentlichen: direkt auf `main`, keine Pull Requests

Gilt für jede Sitzung, lokal wie in der Cloud, und für alle Routinen.

- Jede Änderung an der Website geht direkt auf `main` und damit live: Der Workflow
  `.github/workflows/daily-rebuild.yml` baut und deployt bei jedem Push auf `main`.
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
- Lehnt der Server den Push auf `main` wegen fehlender Rechte ab (Cloud-Sitzungen dürfen
  manchmal nur ihren eigenen Branch pushen): auf den Branch der Sitzung pushen, keinen PR
  öffnen und im Abschlussbericht „Direkt-Push abgelehnt: <Fehlermeldung>“ melden.
