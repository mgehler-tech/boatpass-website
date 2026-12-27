# Vorschlag: Links und Bewertungen außerhalb der Website

Stand: 27.12.2026. Nur ein Vorschlag, es wurde nichts verschickt oder veröffentlicht. Er ersetzt
die beiden Inhaber-Maßnahmen 7 und 8 aus `docs/seo-audit-2026-12-27.md`, weil zwei Punkte daraus so
nicht umgesetzt werden sollten.

## Was am Audit-Vorschlag nicht geht

- **Kostenloser Zugang gegen einen Link:** Google führt „Exchanging goods or services for links“
  ausdrücklich als Linkspam auf. Ein Angebot an Bootsschulen darf also keinen Link verlangen.
  Quelle: [Google-Spamrichtlinien](https://developers.google.com/search/docs/essentials/spam-policies)
- **Bootsschulen per E-Mail anschreiben:** Werbung per E-Mail braucht die vorherige ausdrückliche
  Einwilligung, auch gegenüber Unternehmen. Ein Anruf ist gegenüber Unternehmen bei mutmaßlicher
  Einwilligung möglich. Quelle: [§ 7 Abs. 2 UWG](https://www.gesetze-im-internet.de/uwg_2004/__7.html).
  Das ist keine Rechtsberatung, im Zweifel vorher klären. Briefpost und persönliche Gespräche
  (Messe, Hafen, eigene Fahrschule) nennt Absatz 2 nicht.

## Reihenfolge

### 1. Statistik an Fachmedien geben (größte Chance auf echte Links)

Aufhänger sind eigene Zahlen, die es so nicht fertig zu lesen gibt: Alle 15 amtlichen
Navigationsaufgaben für den SBF See sind ausgezählt (135 Teilfragen).

- Ein Schifffahrtszeichen beschreiben: in 15 von 15 Aufgaben
- Rechtweisenden Kurs angeben und Peilungen eintragen: je 14 von 15
- Peilungen umrechnen und Magnetkompasskurs berechnen: je 13 von 15
- Besteckversetzung angeben: nur 4 von 15

Zielseite: `/blog/sbf-see-navigationsaufgaben-erklaert/`. Empfänger: Redaktionen von
Wassersportmagazinen, am besten über deren Kontaktformular oder Redaktionsadresse für
Themenvorschläge.

Entwurf:

> Betreff: Ausgezählt: Was in den SBF-See-Navigationsaufgaben wirklich drankommt
>
> Guten Tag,
>
> ich bin Marius und entwickle die Lern-App BoatPass. Für einen Ratgeber habe ich alle 15 amtlichen
> Navigationsaufgaben zum SBF See ausgezählt. Kurse, Peilungen und Schifffahrtszeichen kommen in fast
> jeder Aufgabe vor, die Besteckversetzung nur in vier von 15.
>
> Falls das für eure Leserinnen und Leser interessant ist, schicke ich euch gern die vollständige
> Tabelle. Ihr könnt sie mit Quellenangabe frei verwenden.
>
> Viele Grüße
> Marius

### 2. Aufnahme in bestehende App-Vergleiche anfragen

`bootsschulex.de` und `vodafone.de` stehen laut Audit bei „App Vergleich“ auf Seite 1. Ein kurzer
Hinweis an die Redaktion genügt: was BoatPass kostet, was gratis ist, für welche Scheine es gilt.
Einen Testzugang nur anbieten, wenn die Redaktion danach fragt, und ihn nicht an einen Link knüpfen.
Bezahlte Platzierungen müssen mit `rel="sponsored"` gekennzeichnet sein und helfen dem Ranking nicht.

### 3. Bootsschulen aus den Städteseiten

Anrufen statt mailen, zuerst dort, wo du selbst Kontakte hast. Anlass ist der eigene Eintrag:

> Hallo, hier ist Marius von BoatPass. Ihr steht bei uns in der Übersicht der Bootsschulen in
> [Stadt]. Ich wollte kurz prüfen, ob eure Angaben noch stimmen. Und falls eure Kursteilnehmer
> zwischen den Terminen üben wollen: Den Fragebogen auf der Website gibt es kostenlos, ohne
> Anmeldung. Darf ich euch den Link dazu per E-Mail schicken?

Die letzte Frage holt zugleich die Einwilligung für die E-Mail ein (Datum und Name notieren).
Ob die Schule den Fragebogen verlinkt, bleibt ihr überlassen.

### 4. App-Bewertungen

Nach einer bestandenen Prüfungssimulation den Bewertungsdialog des Betriebssystems aufrufen.

- Apple: nur die eigene Schnittstelle, selbst gebaute Bewertungsabfragen sind nicht erlaubt,
  höchstens dreimal in 365 Tagen
  ([Review Guidelines 5.6.1](https://developer.apple.com/app-store/review/guidelines/),
  [Ratings and Reviews](https://developer.apple.com/app-store/ratings-and-reviews/)).
- Google: keine Vorfrage wie „Gefällt dir die App?“ vor dem Dialog
  ([In-App Review API](https://developer.android.com/guide/playcore/in-app-review)).
- Keine Belohnung für Bewertungen anbieten.

Ob die App schon einen solchen Dialog hat, ließ sich nicht prüfen: Der App-Code liegt nicht auf
diesem Mac.

## Woran wir den Erfolg messen

Search Console, Bericht „Links“: Zahl der verweisenden Domains heute notieren und nach acht Wochen
vergleichen. Für die App: Zahl der Bewertungen je Store (laut Audit 63).
