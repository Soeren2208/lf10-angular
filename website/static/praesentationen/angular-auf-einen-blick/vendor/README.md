# Vendor-Assets

Lokal gebündelte Libraries für Offline-Nutzung.

| Library | Version | Größe | Lizenz | Zweck |
|---|---|---|---|---|
| reveal.js | 5.x | ~400 KB | MIT | Präsentations-Engine |
| mermaid.js | 11.x | ~3 MB | MIT | Diagramme (Flowchart, Sequenz, Klassen, ER, State) |
| CodeMirror | 5.65.x | ~400 KB (inkl. 7 Modes) | MIT | Syntax-Highlighting + Edit für Code-Slides |

## Hinweis zu CodeMirror

Wir nutzen **CodeMirror 5** statt 6. CM6 ist modular (ES-Modules, Bundler-Pflicht), CM5 ist ein Single-File-Script mit direkter Browser-Kompatibilität — passend für unser Build-less-Template.

**Unterstützte Modes:** python, javascript, sql, clike (Java), xml, htmlmixed, css.

## Update-Policy

- Beim Update: Vendor-Datei ersetzen, Smoke-Test durchlaufen (siehe `../TESTING.md`)
- Major-Version-Updates: Prüfen, ob Prototyp-HTML angepasst werden muss

## Warum lokal und nicht CDN?

- Offline-Nutzung in Klassenräumen ohne stabilem WLAN
- DSGVO-Konformität: keine externen Requests beim Öffnen der Präsentation
- Reproduzierbarkeit: Präsentationen funktionieren auch in 5 Jahren noch
