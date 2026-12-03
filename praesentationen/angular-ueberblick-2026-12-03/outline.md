# Slide-Outline — Angular auf einen Blick: Komponenten, Services, Daten

Status: **freigegeben am 03.12.2026** („passt“). Keine Eigenentwürfe (Innovationsgrad konservativ). Beispiel durchgehend: das Ticket-Board aus Tutorial 2.

Änderung beim Bau: Aus 25 Folien wurden 27. Die zwei ConcepTest-Runden (Folie 23) sind zwei eigene Folien (23 und 24), und die Musterzeichnung nach dem Retrieval-Auftrag ist eine eigene Folie (26). Die Nummern der Tabelle unten gelten für den freigegebenen Entwurf, in der fertigen Präsentation ab Folie 23 um eins, ab Folie 25 um zwei verschoben.

| Nr | Phase | Inhalt | Move | Prototyp | Prototyp-Abweichung | Rendering | Sozialform | Dauer |
|---|---|---|---|---|---|---|---|---|
| 1 | Titel | „Angular auf einen Blick“ | Admin | TitleSlide | — | Text | Plenum | 0.5 |
| 2 | Landkarte | Die fünf Fragen des Überblicks als ein Weg: Komponente, Eltern und Kind, Schichten, Service, eine Wahrheit | Admin | ContentSlide | — | Mermaid | Plenum | 1.5 |
| | **Teil 1: Komponenten** | | | | | | | |
| 3 | T1 Einstieg | Screenshot des Boards: „Zeichne Kästen um alles, was du für einen eigenen Baustein hältst.“ | Predict | PredictSlide | — | Text + Bild | Einzel | 3 |
| 4 | T1 Auflösung | Die Oberfläche und der Baum darunter: Rahmen und Komponentenbaum (App, Board, Spalte, Karte) erscheinen schrittweise | Reveal | NotionalMachineSlide | — | Grid-2 + Mermaid | Plenum | 3 |
| 5 | T1 Ausprobieren | Schalter „Rahmen anzeigen“, Hover im Baum markiert den Bereich, Knopf „Karte hinzufügen“ (vordefinierte Szenarien, kein Code nötig) | Manipulate | ProbeSlide | — | Grid-2 (DOM) | Plenum | 3 |
| 6 | T1 Sicherung | Merksatz: Eine Oberfläche ist ein Baum aus Komponenten | Sicherung | MerksatzSlide | — | Text | Plenum | 1 |
| 7 | T1 Aufbau | Eine Komponente besteht aus Logik (.ts), Template (.html) und Stil (.css), schrittweise an der Ticketkarte, am Ende das fertige Ergebnis | Trace | TraceSlide | — | CodeMirror + Grid-2 | Plenum | 4 |
| 8 | T1 Einsetzen | Wie kommt die Karte ins Board: `imports`, `<app-ticket-card>` und die Schleife über die Tickets | Reveal | ContentSlide | — | CodeMirror | Plenum | 2 |
| 9 | T1 Check | ConcepTest: Das Board setzt die Karte zwölfmal ein. Wie viele Objekte der Klasse `TicketCard` gibt es? (M1) | Classify | ConcepTestSlide | — | Text | Partner | 2 |
| 10 | T1 Eltern und Kind | Daten gehen über `input()` nach unten, Meldungen über `output()` nach oben: Klick auf „In Arbeit“ in der Karte bis zur Änderung im Board | Trace | TraceSlide | — | CodeMirror + Mermaid (sequence) | Plenum | 5 |
| 11 | T1 Sicherung | Merksatz: Daten nach unten, Ereignisse nach oben | Sicherung | MerksatzSlide | — | Text + Mermaid | Plenum | 1 |
| 12 | T1 Check | ConcepTest: Die Karte soll den Stand ändern. Wer ändert die Ticketliste? (M2, M3) | Classify | ConcepTestSlide | — | Text | Partner | 2 |
| | **Teil 2: Architektur und Daten** | | | | | | | |
| 13 | T2 Landkarte | „Wo wir stehen“: Teil 1 abgehakt, Teil 2 hervorgehoben | Admin | ContentSlide | — | Mermaid | Plenum | 1 |
| 14 | T2 Einstieg | Zwei Ansichten (Board und Detail) zeigen dasselbe Ticket. In der Detailansicht ändert jemand den Stand. Was zeigt das Board? | Predict | PredictSlide | — | Text + Bild | Einzel | 2 |
| 15 | T2 Vergleich (optional, kürzbar) | Bekanntes Terrain: Spring (Controller, Service, Repository) neben Angular (Komponente, Service, HttpClient) | Contrast | ContrastSlide | — | Grid-2 + Mermaid | Partner | 3 |
| 16 | T2 Schichten | Das Schichtenbild: darstellende Komponente, Container, Service, Server, dazu die Regeln „wer darf was kennen“ als Tabelle | Reveal | ContentSlide | — | Mermaid + Tabelle | Plenum | 5 |
| 17 | T2 Service und DI | `@Service()` und `inject()`: Angular legt eine Instanz an, zwei Komponenten bekommen dieselbe | Trace | TraceSlide | — | CodeMirror + Mermaid | Plenum | 5 |
| 18 | T2 Check | ConcepTest: Zwei Komponenten rufen `inject(TicketService)` auf. Wie viele Services gibt es? (M4, Gegenstück zu Folie 9) | Classify | ConcepTestSlide | — | Text | Partner | 2 |
| 19 | T2 Single Source of Truth | Zwei Kopien gegen eine gemeinsame Quelle: Wo stehen die Daten? | Contrast | ContrastSlide | — | Grid-2 + Mermaid | Partner | 3 |
| 20 | T2 Ausprobieren | Schalter „Jede Ansicht hat eine Kopie“ / „Service“, Knopf „Ticket verschieben“: Bei Kopien laufen die Ansichten auseinander (vordefinierte Szenarien) | Manipulate | ProbeSlide | — | Grid-2 (DOM) | Plenum | 4 |
| 21 | T2 Code (optional, kürzbar) | Der Service in der Praxis: schreibbares Signal privat, nur lesbare Sicht nach außen, eine Methode zum Ändern | Reveal | ContentSlide | — | CodeMirror | Plenum | 3 |
| 22 | T2 Sicherung | Merksatz: Single Source of Truth | Sicherung | MerksatzSlide | — | Text | Plenum | 1 |
| 23 | T2 Check | ConcepTest in zwei Runden: Wohin gehört (a) „Ein Ticket darf nur von Offen nach In Arbeit“ (b) „Die Karte wird bei Dringend rot“? (M5) | Classify | ConcepTestSlide | — | Text | Partner | 3 |
| 24 | T2 Zusammenfassung | Aus dem Gedächtnis: „Zeichne das Board mit Komponenten und Service und beschrifte die Pfeile.“ Danach erscheint die Musterzeichnung | Admin | ArbeitsauftragSlide | — | Text + Mermaid | Partner | 4 |
| 25 | T2 Brücke | Die Landkarte mit allen Antworten, dazu der Hinweis, wo das Gesehene in den Arbeitsblättern vorkommt (Transfer-Signal) | Admin | ContentSlide | — | Mermaid | Plenum | 2 |

## Summen
Slides: 25. Teil 1 (Folien 1 bis 12) ca. 28 Min, Teil 2 (Folien 13 bis 25) ca. 38 Min. Kürzbar um ca. 6 Min: Folien 15 und 21.

## Merksätze (Fachsprache, zur Prüfung)
1. **Folie 6:** Eine Oberfläche besteht aus Komponenten. Jede Komponente kann andere Komponenten enthalten, so entsteht ein Baum.
2. **Folie 11:** Daten gehen über `input()` nach unten, Meldungen über `output()` nach oben. Kinder ändern die Daten der Eltern nie selbst.
3. **Folie 22:** Single Source of Truth: Die Daten stehen an genau einer Stelle, im Service. Alle anderen lesen sie und melden Änderungswünsche.
