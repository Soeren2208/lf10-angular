# QA-Rubric — Angular auf einen Blick

Geprüft am 03.12.2026 mit Edge (Playwright), alle 27 Folien samt Schritten durchlaufen, Bildschirm 1280×720.

## Verfassung (Schicht 1)

| Regel | Ergebnis |
|---|---|
| 1 Mayer Coherence: höchstens 80 Wörter Fließtext, keine Liste mit mehr als 5 Punkten | erfüllt (Fließtext ohne Code, Tabellen und Diagramme: alle Folien unter 80 Wörter, größte Liste hat 5 Punkte) |
| 2 Redundanz: Moderationssätze stehen nicht wörtlich auf der Folie | erfüllt (maschinelle Prüfung) |
| 3 Räumliche Nähe: Code mit Kommentaren im Code oder Teilzielen daneben | erfüllt, Kommentare stehen im Code (Folien 7, 8, 21), Teilziele als Schritte (10, 17) |
| 4 Signaling: Kernbegriffe hervorgehoben | erfüllt (Fettung, Callouts, Markierung der Schritte) |
| 5 Speaker Notes: jede Folie mit „Moderation:“ und „Didaktik:“ | erfüllt, 27 von 27 |
| 6 Design-Tokens: keine Inline-Styles, keine neuen Farben | erfüllt im Quelltext (kein `style=`). Die Mermaid-Klassen (Folien 13, 27) wiederholen die Werte der Tokens, weil Mermaid keine CSS-Variablen kennt. Laufzeit-Styles setzen nur Reveal und CodeMirror. |
| 7 Zugänglichkeit | Knöpfe, Auswahl und Baum sind per Tab und Tastatur erreichbar, Vorhersagefelder mit `aria-label`. Kein Lighthouse-Lauf. |
| 8 Fehlerkultur-Hinweis in der README | erfüllt |

## Funktion

| Prüfung | Ergebnis |
|---|---|
| Konsole beim Durchlauf | keine Fehler, keine Warnungen |
| Diagramme (12 Mermaid) | alle gerendert, Beschriftungen vollständig (Schrift wird vor dem Rendern geladen) |
| Code (6 Blöcke, CodeMirror, dazu 2 einfache Codeblöcke mit Schritt-Markierung) | gerendert, TypeScript, HTML und CSS hervorgehoben |
| Schritte (Fragmente, Markierung) | Folien 7, 10, 17 funktionieren, Rahmen auf Folie 4 erscheinen mit dem Baum |
| Simulation 1 (Folie 5) | Rahmen ein und aus, Karten hinzufügen, Zähler im Baum wächst, Hover verbindet Bild und Baum |
| Simulation 2 (Folie 20) | Kopien: Board „in Arbeit“, Detail „erledigt“, Warnung „Zwei Wahrheiten“. Service: beide Ansichten gleich. Zurücksetzen funktioniert. |
| ConcepTest | Antworten vor der Auflösung neutral, danach richtig grün und falsch rot |
| Timer (Folie 25) | 240 Sekunden, innerhalb 30 bis 600 |
| Höhe | alle Folien innerhalb der 720 Pixel (größte Folie 21 bei 714) |

## Grenzen

- Der vorgesehene Mini-Review durch einen zweiten Agenten wurde nicht gestartet. Stattdessen wurde der Durchlauf maschinell und per Bildschirmfoto geprüft.
- Fachliche Prüfung gegen die Musterlösung des Ticket-Boards (`02-angular-einstieg/solution`): Namen (`TicketBoard`, `TicketCard`, `TicketService`, `TicketDetail`), `input.required`, `output`, `@Service()`, `inject()`, `signal`, `asReadonly()` und der Statuswechsel stimmen. Die Beispielcodes sind gekürzt.
- Die Spalten des Boards sind im Tutorial keine eigenen Komponenten (nur HTML im Board). Die Präsentation zeigt das so und erwähnt in den Notizen, dass man sie auslagern könnte.
- Kein Test mit einer Klasse.
