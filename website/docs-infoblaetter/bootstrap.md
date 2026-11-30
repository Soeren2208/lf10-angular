---
title: "Bootstrap: fertige Klassen fürs Aussehen"
sidebar_label: "Bootstrap"
slug: bootstrap
sidebar_position: 12
---

# Bootstrap: fertige Klassen fürs Aussehen

Im TV-Serien-Tutorial schreibst du das Aussehen nicht selbst. Du benutzt **Bootstrap**, ein CSS-Framework mit fertigen Klassen. Dieses Infoblatt erklärt, wie es eingebunden ist, wie die Namen aufgebaut sind und welche Klassen du im Tutorial triffst.

## 1. Was Bootstrap ist

Bootstrap ist eine Sammlung von **CSS-Klassen**. Du schreibst sie in das `class`-Attribut, und das Element bekommt ein Aussehen:

```html
<button class="btn btn-primary">Anlegen</button>
```

`btn` macht aus dem Element einen Knopf, `btn-primary` färbt ihn in der Hauptfarbe. Du schreibst kein CSS, nur Klassennamen. Der Vorteil: Alle Elemente der Anwendung sehen zusammen aus, und du musst dich nicht um Farben, Abstände und Schriften kümmern.

Der Nachteil: Die Klassen musst du **kennen oder nachschlagen**. Dafür gibt es die Dokumentation unter [getbootstrap.com](https://getbootstrap.com/docs/5.3/).

## 2. So ist es eingebunden

Bootstrap kommt **als Paket in dein Projekt**, nicht über das Internet:

```bash
npm install bootstrap bootstrap-icons
```

In `src/styles.css` stehen zwei Zeilen:

```css
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'bootstrap-icons/font/bootstrap-icons.css';
```

Das bedeutet:

- Die Anwendung funktioniert **auch ohne Netz**, denn die Dateien liegen im Projekt.
- Es werden **keine Daten an Dritte** übertragen. Bei einem Link auf einen fremden Server (ein sogenanntes CDN) würde der Browser bei jedem Aufruf dort anfragen.
- `src/styles.css` gilt für die **ganze Anwendung**. Das CSS einer Komponente (`show-list.css`) gilt nur dort. Bootstrap steht deshalb in `styles.css`.

## 3. Wie die Namen aufgebaut sind

Die meisten Klassen folgen einem Muster. Wenn du es kennst, kannst du viele Namen erraten.

### Abstände

`m` (margin, Abstand außen) oder `p` (padding, Abstand innen), dann die Seite, dann die Größe:

| Teil | Bedeutung |
|---|---|
| `m` / `p` | Abstand **außen** / **innen** |
| `t`, `b`, `s`, `e` | oben (*top*), unten (*bottom*), Anfang (*start*), Ende (*end*) |
| `x`, `y` | links und rechts / oben und unten |
| ohne Buchstaben | auf allen vier Seiten |
| `0` bis `5` | Größe: `0` kein Abstand, `1` klein, `3` normal (1 rem), `5` groß |

Beispiele: `mt-3` Abstand oben, `me-1` kleiner Abstand rechts (am Ende), `mb-0` kein Abstand unten, `my-4` Abstand oben und unten, `p-0` kein Innenabstand, `py-2` etwas Innenabstand oben und unten.

### Farben und Zustände

Bootstrap kennt Namen für Absichten: `primary` (Hauptfarbe), `secondary` (gedämpft), `danger` (Fehler, rot), `success` (Erfolg, grün), `warning` (Hinweis, gelb). Sie lassen sich mit verschiedenen Klassen verbinden:

| Klasse | Wirkung |
|---|---|
| `btn-primary`, `btn-danger` | gefüllter Knopf in dieser Farbe |
| `btn-outline-danger`, `btn-outline-secondary` | Knopf nur mit Rand |
| `alert-danger`, `alert-warning` | farbige Meldung |
| `text-danger`, `text-success` | Text in dieser Farbe |
| `text-body-secondary` | Text in gedämpftem Grau |

### Größen

`btn-sm` und `form-control-sm` sind die **kleinen** Varianten von Knopf und Eingabefeld, `small` macht Text kleiner.

## 4. Das Raster

Bootstrap teilt die Breite in **12 Spalten**. Eine `row` ist eine Zeile, `col-md-7` ein Kästchen darin mit sieben Spalten. Zwei Kästchen mit `col-md-7` und `col-md-5` füllen die Zeile genau (7 + 5 = 12).

```html
<div class="container">
  <div class="row">
    <div class="col-md-7">Liste und Formular</div>
    <div class="col-md-5">Details</div>
  </div>
</div>
```

Das `md` ist ein **Haltepunkt**: Erst **ab** einer Breite von 768 Pixeln stehen die Kästchen **nebeneinander**. Auf einem schmaleren Bildschirm, zum Beispiel einem Smartphone, stehen sie **untereinander** und nehmen die volle Breite. So passt sich die Seite der Breite an, ohne dass du etwas dafür schreibst.

| Haltepunkt | ab Breite |
|---|---|
| `sm` | 576 px |
| `md` | 768 px |
| `lg` | 992 px |
| `xl` | 1200 px |

`container` hält den Inhalt in einer lesbaren Breite und gibt einen Rand.

## 5. Die Klassen im TV-Serien-Tutorial

| Bereich | Klassen | Wirkung |
|---|---|---|
| Tabelle | `table table-striped table-hover align-middle` | Tabelle mit Streifen, Hervorhebung beim Darüberfahren, Inhalte senkrecht mittig |
| ausgewählte Zeile | `table-active` | die Zeile wird hervorgehoben |
| Knöpfe | `btn btn-primary`, `btn-outline-secondary`, `btn-danger`, `btn-link` | Hauptknopf, Knopf mit Rand, roter Knopf, Knopf der wie ein Link aussieht |
| Meldungen | `alert alert-danger`, `alert alert-warning` | Fehler in Rot, Hinweis in Gelb |
| Ladeanzeige | `spinner-border text-primary` | sich drehender Kreis |
| Eingabefeld | `form-label`, `form-control` | Beschriftung und Feld |
| Karte | `card`, `card-body`, `card-title` | umrandete Fläche mit Inhalt und Titel |
| Bild | `img-fluid rounded` | nie breiter als die Spalte, gerundete Ecken |
| Anordnung | `d-flex justify-content-between align-items-center` | Elemente in einer Reihe, links und rechts verteilt, senkrecht mittig |
| | `d-block` | ein Element wie `<app-show-form>` wird zu einem Block |
| Text | `text-start`, `text-end`, `text-nowrap`, `fw-bold` | linksbündig, rechtsbündig, kein Zeilenumbruch, fett |
| Überschrift | `h5` | eine `<h2>` sieht aus wie eine kleine Überschrift (`h1` bis `h6` ändern nur die Größe) |

## 6. Symbole mit Bootstrap Icons

`bootstrap-icons` bringt kleine Symbole mit. Du schreibst ein leeres Element mit zwei Klassen:

```html
<i class="bi bi-pencil" aria-hidden="true"></i> Ändern
```

`bi` sagt: „Das ist ein Symbol.“ `bi-pencil` sagt, welches (hier ein Stift). Die Namen findest du auf [icons.getbootstrap.com](https://icons.getbootstrap.com/). `aria-hidden="true"` versteckt das Symbol vor Screenreadern, denn der Text „Ändern“ steht direkt dabei.

## 7. Barrierefreiheit

Bootstrap hilft, ersetzt aber nicht das Mitdenken:

- **Knöpfe sind `<button>`**, nicht ein `<div>` mit der Klasse `btn`. Nur ein Knopf lässt sich mit der **Tabulatortaste** erreichen und mit der Eingabetaste auslösen.
- Der Spinner hat `role="status"` und einen Text mit `visually-hidden`: Er ist **nur für Screenreader sichtbar**, auf dem Bildschirm steht dann nur der Kreis.
- Eine Meldung hat `role="alert"`, damit ein Screenreader sie **sofort vorliest**.
- Ein Bild bekommt einen **Alternativtext** (`alt`).
- Farbe allein genügt nicht: Eine rote Meldung braucht auch einen Text, der sagt, was los ist.

## 8. Die häufigsten Fehler

| Symptom | Ursache | Lösung |
|---|---|---|
| Nichts sieht nach Bootstrap aus. | Der `@import` in `src/styles.css` fehlt, oder `npm install` wurde nicht ausgeführt. | `styles.css` prüfen, Bootstrap installieren, `npm start` neu starten. |
| Eine Klasse hat keine Wirkung. | Tippfehler im Klassennamen. Für den Browser ist eine unbekannte Klasse **kein Fehler**, sie tut einfach nichts. | Name mit der Dokumentation vergleichen. |
| `table-striped` zeigt keine Streifen. | Die Klasse `table` fehlt. `table-striped` ergänzt `table` nur. | Beide Klassen schreiben. |
| Die Spalten stehen untereinander statt nebeneinander. | Das Fenster ist schmaler als der Haltepunkt (`md`: 768 px). | Fenster verbreitern oder das Smartphone-Verhalten so lassen. |
| Das Symbol erscheint als leeres Kästchen. | Der `@import` für `bootstrap-icons` fehlt oder der Name stimmt nicht. | `styles.css` prüfen, Namen auf icons.getbootstrap.com nachsehen. |
| Das Bootstrap-Aussehen ändert sich in einer Komponente nicht. | Das CSS der Komponente überschreibt es, oder du hast Bootstrap in `show-list.css` statt in `styles.css` eingebunden. | Bootstrap nur in `styles.css`, eigene Regeln sparsam. |
