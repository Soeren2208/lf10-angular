# Kontext — Angular auf einen Blick: Komponenten, Services, Daten

## Meta
- Lernfeld: LF10 (Angular mit TypeScript)
- Klasse: FIAE, Schulzentrum Utbremen
- Purpose: Überblick (Lehrervortrag zur Einführung, nahe an Sicherung/Advance Organizer), kein Recap einer einzelnen Stunde
- Geplante Dauer: Teil 1 ca. 28 Min, Teil 2 ca. 38 Min (zwei Termine möglich, eine Datei)
- topic_family_primary: diagramm
- topic_family_secondary: flow

## Lernziele
1. Die Schüler können sagen, dass eine Oberfläche aus verschachtelten Komponenten besteht, und das an einem Bild zeigen.
2. Sie können die drei Teile einer Komponente (Logik, Template, Stil) benennen und sagen, wie Eltern und Kinder über `input()` und `output()` zusammenarbeiten.
3. Sie können die Schichten einer Angular-Anwendung (darstellende Komponente, Container, Service, Server) nennen und sagen, wer was kennen darf.
4. Sie können erklären, was ein Service ist und wie Dependency Injection (`@Service()`, `inject()`) ihn liefert.
5. Sie können Single Source of Truth erklären und sagen, wohin eine Regel gehört.

## Misconceptions (Annahmen der Präsentation, von der Lehrkraft zu bestätigen)
| ID | Beschreibung | Quelle |
|----|---|---|
| M1 | Eine Komponente ist wie ein Service: Es gibt nur eine Instanz davon. | Annahme (Verwechslung der Lebensdauer) |
| M2 | Ein Kind darf die Daten, die es von den Eltern bekommt, selbst ändern. | Annahme (Tutorial 2, AB 03) |
| M3 | Kinder sprechen untereinander oder holen sich Daten selbst vom Server. | Annahme, siehe Infoblatt „Container und Presentational“ |
| M4 | `inject()` legt jedes Mal ein neues Objekt an. | Annahme (Vergleich mit `new` in Java) |
| M5 | Jede Ansicht darf ihre eigene Kopie der Daten halten, das ist harmlos. | Annahme (Single Source of Truth) |
| M6 | Eine Komponente im Template ist nur ein HTML-Tag, kein Objekt. | ergänzt beim Bau (Folie 9) |
| M7 | Eine Regel gehört dorthin, wo sie ausgelöst wird (Karte, Board, Template). | ergänzt beim Bau (Folien 23, 24) |
| M8 | Alles gehört in den Service oder in den Server, auch das Aussehen. | ergänzt beim Bau (Folie 24) |

## Kern-Begriffe (für Merksatz)
- Komponente (component): Baustein der Oberfläche aus Klasse, Template und Stil
- Eltern und Kind (parent, child): die einsetzende und die eingesetzte Komponente
- Eingang `input()`, Ausgang `output()`: Daten hinein, Meldungen heraus
- Service: Klasse mit `@Service()`, eine geteilte Instanz für die ganze Anwendung
- Dependency Injection: Die Klasse bestellt, was sie braucht (`inject()`), Angular liefert es
- Single Source of Truth: Es gibt genau eine Stelle, an der die Daten stehen

## Aufzugreifende Schülerergebnisse
Entfällt.

## Klassen-Niveau
GEMISCHT
