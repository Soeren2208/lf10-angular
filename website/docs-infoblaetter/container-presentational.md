---
title: "Container und Presentational: wer kennt was?"
sidebar_label: "Container und Presentational"
slug: container-presentational
sidebar_position: 11
---

# Container und Presentational: wer kennt was?

Eine Komponente, die Daten vom Server holt, sie prüft, anzeigt und Eingaben entgegennimmt, wird schnell unübersichtlich. Dieses Infoblatt zeigt ein Muster, das die Aufgaben auf mehrere Komponenten verteilt: **Container und Presentational**.

## 1. Das Problem

Stell dir eine einzige Komponente vor, die alles tut: Sie ruft den Server auf, hält die Serien, zeigt die Tabelle, hat das Formular und die Detailansicht. Das funktioniert, aber:

- Du kannst **nichts wiederverwenden**: Die Tabelle gibt es nur zusammen mit dem Server-Aufruf.
- Du kannst **nichts einzeln ausprobieren**: Um die Tabelle zu zeigen, brauchst du den ganzen Server.
- Jede Änderung trifft **die ganze Datei**, und niemand sieht mehr, wo was passiert.

## 2. Zwei Rollen

| | Container | Presentational (darstellend) |
|---|---|---|
| Aufgabe | **holt und steuert**: kennt die Daten und verbindet die Teile | **zeigt an** und meldet, was der Benutzer tut |
| Kennt Services und Server? | ja (`inject(ShowService)`) | **nein** |
| Woher kommen die Daten? | aus Services | über **Eingänge** (`input()`) |
| Wohin gehen Aktionen? | in Services | über **Ausgänge** (`output()`) nach oben |
| Template | wenig eigenes HTML, setzt vor allem Kinder zusammen | das eigentliche Aussehen |
| Wiederverwendbar? | kaum | ja, in jedem Projekt mit gleichen Daten |

## 3. Im TV-Serien-Tutorial

`MainView` ist der Container. `ShowList`, `ShowForm` und `ShowDetail` sind darstellende **Kinder**:

```mermaid
flowchart TB
  S["ShowService<br/>hält die Serien"] -->|Signals| M["MainView<br/>Container"]
  T["TvmazeService<br/>lädt Details"] -->|Ressource| M
  M -->|"input: shows, selectedId"| L["ShowList"]
  M -->|"input: shows, isSaving, error"| F["ShowForm"]
  M -->|"input: show, details, isLoading, error"| D["ShowDetail"]
  L -->|"output: choose, rename, remove"| M
  F -->|"output: create"| M
  D -->|"output: retry"| M
```

Die **Daten gehen nach unten**, die **Ereignisse nach oben**. Kinder sprechen **nie** miteinander und kennen weder Service noch Server. Ein Beispiel aus der Liste:

```ts
export class ShowList {
  readonly shows = input.required<readonly Show[]>();   // Daten hinein
  readonly selectedId = input<number | null>(null);
  readonly choose = output<Show>();                     // Ereignisse heraus
  readonly remove = output<number>();
}
```

Und so reicht der Container beides durch:

```html
<app-show-list
  [shows]="service.shows()"
  [selectedId]="selected()?.id ?? null"
  (choose)="choose($event)"
  (remove)="service.remove($event)"
/>
```

Der Container **rechnet nicht viel und zeigt nichts selbst an**. Er verbindet: Er liest Signale und gibt sie weiter, und er reicht Ausgänge an die Services durch.

## 4. Was das bringt

- **Jede Komponente hat eine Aufgabe.** Wer wissen will, woher die Serien kommen, schaut in den Container. Wer wissen will, wie die Tabelle aussieht, schaut in `ShowList`.
- **Darstellende Komponenten sind leicht auszuprobieren.** Du gibst ihnen Daten und siehst das Ergebnis, ohne Server.
- **Änderungen bleiben klein.** Wechselt die Datenquelle, wird der Container angepasst. Die Tabelle merkt es nicht.
- **Der Datenfluss ist nachvollziehbar.** Daten laufen immer nach unten, Ereignisse immer nach oben, nie quer.

## 5. Ein weiterer Grund: eine Quelle für die Wahrheit

Im Tutorial steht die Liste der Serien **nur im Service** (*Single Source of Truth*). Der Container merkt sich bei der Auswahl nur die **Nummer** und leitet die gewählte Serie mit `computed` aus der Liste ab. Hätte er eine **Kopie** der gewählten Serie, wäre sie nach einer Änderung des Titels veraltet. Das Muster hilft dabei: Wer Daten besitzt, ist **eindeutig** (der Service), und wer sie nur anzeigt, **kopiert nichts**.

## 6. Woran du Verstöße erkennst

| Beobachtung | Was nicht stimmt | Besser |
|---|---|---|
| Eine darstellende Komponente hat `inject(ShowService)`. | Sie kennt jetzt den Service und ist nicht mehr unabhängig. | Daten per `input()`, Aktionen per `output()`. |
| Der Container hat viel HTML mit Tabellen und Klassen. | Er stellt selbst dar. | Das HTML in eine darstellende Komponente auslagern. |
| Zwei Kinder reden direkt miteinander. | Der Datenfluss geht quer. | Über den Container: Ausgang des einen, Eingang des anderen. |
| Ein Kind ändert Daten, die es über `input()` bekommen hat. | Es besitzt sie nicht. | Eine Änderung **melden** (`output()`), der Container oder Service ändert. |

## 7. Wo das Muster nicht passt

Bei **tief verschachtelten** Komponenten wird das Durchreichen lästig: Der Container gibt Daten an ein Kind, das sie nur an ein Enkelkind weitergibt. Dann ist es in Ordnung, wenn eine Komponente weiter unten **selbst** einen Service holt. Bei kleinen Anwendungen mit wenigen Komponenten, wie im Tutorial, ist das Muster dagegen eine gute Regel: **Wer den Service kennt, ist der Container, alle anderen sind darstellend.**
