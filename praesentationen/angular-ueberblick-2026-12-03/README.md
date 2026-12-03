# Angular auf einen Blick: Komponenten, Services, Daten

Lehrervortrag (Reveal.js) mit 27 Folien für Schüler am Ende von Tutorial 1 oder in Tutorial 2 (Ticket-Board). Beispiel durchgehend: das Ticket-Board aus dem Kurs.

## Öffnen

Doppelklick auf `index.html`, oder mit einem lokalen Server:

```powershell
npx http-server . -p 8080
```

Dann `http://localhost:8080` im Browser. Alles liegt lokal im Ordner (auch Reveal.js, Mermaid und CodeMirror), es braucht kein Internet.

## Tasten

| Taste | Wirkung |
|---|---|
| Pfeil rechts, Leertaste | nächste Folie oder nächster Schritt |
| Pfeil links | zurück |
| `s` | Presenter-Ansicht mit Notizen (Moderation und Begründung) |
| `f` | Vollbild |
| `t` | Timer auf der aktuellen Folie neu starten |
| `Esc` | Übersicht aller Folien |

## Aufbau

| Teil | Folien | Dauer | Inhalt |
|---|---|---|---|
| Einstieg | 1 bis 2 | 2 Min | Titel, Landkarte der fünf Fragen |
| **Teil 1: Komponenten** | 3 bis 12 | ca. 26 Min | Komponentenbaum, Aufbau einer Komponente, Eltern und Kind, `input()` und `output()` |
| **Teil 2: Architektur und Daten** | 13 bis 27 | ca. 40 Min | Schichten, Service und Dependency Injection, Single Source of Truth, wohin gehört eine Regel |

Beide Teile lassen sich an zwei Terminen zeigen. Teil 2 beginnt mit einer eigenen Landkarte (Folie 13).

**Kürzen:** Folie 15 (Vergleich mit Spring) und Folie 21 (der Service als Code) sind als optional gekennzeichnet und sparen zusammen etwa 6 Minuten.

## Ausprobier-Folien

- **Folie 5:** Rahmen um die Komponenten ein- und ausblenden, Karten hinzufügen, mit der Maus über den Baum fahren (Bild und Baum werden verbunden).
- **Folie 20:** „Jede Ansicht hat ihre Kopie“ gegen „Beide lesen vom Service“. Bei Kopien laufen Board und Detailansicht auseinander.

Beide sind feste Szenarien, kein freier Code. Sie funktionieren ohne Internet.

## ConcepTest-Folien

Die Antworten sehen vor der Auflösung alle gleich aus. Ein Klick (Pfeil rechts) färbt die richtige grün und die falschen rot. Zu jeder falschen Antwort steht in den Notizen, welches Missverständnis sie kodiert (M1 bis M8, siehe `context.md`).

## WICHTIGER HINWEIS zur didaktischen Einbettung

Diese Präsentation macht Schüler-Fehler sichtbar. Nur einsetzen, wenn Psychological Safety besteht (siehe Didaktik-Repo `fehlerkultur-im-unterricht`). Bei den Vorhersage- und ConcepTest-Folien nicht Namen nennen, sondern Antworten sammeln und Fehler als Lerngelegenheit behandeln.

## Disclaimer

Kein Schülertest. Vor dem Einsatz in der Klasse einmal durchlaufen und danach bewerten. Das Review war eine Prüfung durch die KI selbst (Regeln, Browser-Durchlauf), kein zweites Gutachten.

## Anpassungen gegenüber dem Template

- `js/primitives.js`: TypeScript-Hervorhebung (`typescript`), CodeMirror wird beim Foliensprung neu gezeichnet, Mermaid wartet auf die Schrift (sonst werden Kästen zu schmal), Fragmente können Klassen an anderen Elementen schalten (Rahmen auf Folie 4).
- `js/simulationen.js`: die beiden Ausprobier-Folien.
- `css/praesentation.css`: Stil für die Folientypen und die Ausprobier-Folien, nur in diesem Ordner.

Dateien: `debrief.md`, `context.md` (inkl. angenommener Missverständnisse), `outline.md` (freigegebene Folienübersicht), `qa-rubric.md` (Prüfung).
