---
title: "Observables: Datenströme"
sidebar_label: "Observables"
slug: observables
sidebar_position: 9
---

# Observables: Datenströme

Im TV-Serien-Tutorial holt die Anwendung Daten von einem Server, und die Antwort kommt erst **später**. Angular beschreibt so etwas mit einem **Observable**. Dieses Infoblatt zeigt, woher die Idee kommt, wie ein Observable funktioniert und wo die Stolperstellen liegen.

## 1. Die Idee kennst du schon: melden und zuhören

Im Ticket-Board meldet die Karte mit `output()`, dass sich der Stand eines Tickets ändern soll. Das Board hört zu:

```html
<app-ticket-card [ticket]="ticket" (statusChange)="changeStatus(ticket.id, $event)" />
```

Die Karte (der Sender) weiß nicht, was mit ihrer Meldung geschieht. Das Board (der Zuhörer) legt es fest. Aus Java kennst du diese Aufteilung als **Beobachter-Muster** (Observer-Pattern): Ein Sender ruft alle auf, die sich bei ihm angemeldet haben.

Ein Observable ist dieselbe Idee in einer ausgebauten Form:

| `output()` einer Komponente | Observable |
|---|---|
| Du gibst an, was bei einer Meldung geschieht: `(statusChange)="…"`. | Du gibst bis zu **drei** Funktionen: `next`, `error`, `complete`. |
| Es gibt nur den Fall „es wurde etwas gemeldet“. | Es gibt auch den Fall „es ist etwas schiefgegangen“ (`error`) und „es kommt nichts mehr“ (`complete`). |
| Die Karte meldet, ob jemand zuhört oder nicht. | Eine Anfrage mit `HttpClient` startet erst, wenn sich jemand anmeldet (`subscribe`). |
| Angular meldet das Board ab, wenn die Karte verschwindet. | Du meldest dich mit `unsubscribe()` ab, wenn der Strom nicht von selbst endet. |

## 2. Ein Datenstrom

Du kannst dir ein Observable als **Datenstrom** vorstellen: Werte kommen nacheinander an, irgendwann später.

![Drei Zeitachsen: Die Antwort eines Servers ist ein Wert und dann das Ende, ein Fehler ist ein Kreuz, die Eingaben in einem Suchfeld sind viele Werte ohne Ende](/img/tutorial-03/03-observable-strom.svg)

- Ein `Observable<T>` ist die **Beschreibung** eines solchen Stroms. `T` ist der Typ der Werte.
- Ein Strom liefert **keinen, einen oder viele** Werte.
- Ein Datenstrom meldet sich auf drei Wegen. `next`: ein Wert ist da. `error`: etwas ist schiefgegangen, **danach kommt nichts mehr**. `complete`: es kommt nichts mehr, und es war kein Fehler.
- Nach `error` oder `complete` ist der Strom **zu Ende**. Es gibt keinen Wert mehr.

Die Antwort eines Servers ist der **einfachste** Strom: genau ein Wert, dann `complete`, oder ein Fehler. Die Eingaben in einem Suchfeld wären ein Strom mit vielen Werten, der nicht von selbst endet.

## 3. Nichts passiert ohne `subscribe`

Ein Observable ist zunächst nur eine **Beschreibung**, wie ein Rohr, das verlegt ist, aber in dem noch kein Wasser fließt. Erst `subscribe` dreht den Hahn auf:

```ts
const shows$ = http.get<ShowDto[]>('http://localhost:3000/api/shows'); // noch keine Anfrage

shows$.subscribe({
  next: (shows) => console.log(shows), // jetzt geht die Anfrage ab
  error: (error) => console.error(error),
  complete: () => console.log('fertig'),
});
```

Ein Observable dieser Art nennt man **kalt**: Es fängt mit jedem `subscribe` von vorn an. Meldest du dich **zweimal** an, geht die Anfrage **zweimal** ab.

```ts
shows$.subscribe(show1Handler); // Anfrage 1
shows$.subscribe(show2Handler); // Anfrage 2
```

Das ist in der Regel nicht gewollt. Deshalb hält in der Anwendung **ein** Service die Daten (in einem Signal), und die Komponenten lesen nur dieses Signal.

## 4. Eingreifen mit `pipe`

Mit `pipe` baust du **Stationen** in den Strom, durch die jeder Wert läuft, bevor er beim Abonnenten ankommt. Der Strom selbst ändert sich dabei nicht: `pipe` liefert einen neuen, verlängerten Strom.

![Der Weg einer Antwort: Server, http.get als Observable, die Station map in pipe, subscribe am Ende. Erst subscribe lässt etwas fließen](/img/tutorial-03/04-observable-pipe.svg)

Die Stationen heißen **Operatoren**. Die wichtigsten:

| Operator | Was er tut | Vergleich mit einer Liste |
|---|---|---|
| `map(f)` | verwandelt jeden Wert | `array.map(f)` |
| `filter(f)` | lässt nur Werte durch, für die `f` wahr ist | `array.filter(f)` |
| `tap(f)` | schaut jeden Wert an (zum Beispiel für eine Ausgabe), ohne ihn zu ändern | |
| `catchError(f)` | greift ein, wenn ein Fehler kommt, und ersetzt den Strom | `catch` in Java |
| `switchMap(f)` | startet für jeden Wert einen neuen Strom und **bricht den alten ab** | |

Im TV-Serien-Tutorial brauchst du `map` und `catchError`. Beachte: `map` des Observables und `map` der Liste heißen gleich, sind aber **zwei verschiedene**. Das eine arbeitet an Werten, die nacheinander eintreffen, das andere an einer Liste, die schon da ist. `switchMap` arbeitet im Hintergrund, wenn eine **Ressource** (`rxResource`) bei einer neuen Auswahl die alte Anfrage abbricht.

Der Fehler läuft auf einem **eigenen Weg** durch dieselben Stationen. `map` lässt ihn vorbei, `catchError` ist die Station für ihn:

![Zwei Wege: Werte laufen durch map zu subscribe, ein Fehler läuft an map vorbei durch catchError, das ihn in einen ApiError übersetzt](/img/tutorial-03/05-observable-catcherror.svg)

## 5. Abmelden

`subscribe` gibt ein Objekt zurück, mit dem du dich abmelden kannst:

```ts
const subscription = shows$.subscribe((shows) => console.log(shows));
subscription.unsubscribe(); // läuft die Anfrage noch, wird sie abgebrochen
```

Bei einer HTTP-Antwort musst du das **meist nicht** tun: Der Strom endet von selbst nach dem einen Wert oder nach einem Fehler. Anders bei Strömen ohne Ende, zum Beispiel einem Zeitgeber. Wer sich dort nie abmeldet, bekommt Werte, bis die Seite geschlossen wird. Eine Ressource (`rxResource`) meldet sich selbst ab und bricht eine laufende Anfrage ab, wenn sich der Titel ändert oder die Komponente verschwindet.

## 6. Observable und Signal

Beides sind Mittel für Werte, die sich über die Zeit ändern, aber sie haben unterschiedliche Aufgaben:

| | Signal | Observable |
|---|---|---|
| Hat immer einen aktuellen Wert? | ja, man kann ihn jederzeit lesen (`count()`) | nein, es gibt nur die Werte, die gerade ankommen |
| Wie viele Werte? | immer genau einer, der aktuelle | keiner, einer oder viele |
| Kann es enden oder scheitern? | nein | ja: `complete` und `error` |
| Wofür? | Zustand, den die Oberfläche anzeigt | Vorgänge: Anfragen, Eingaben, Zeitgeber |
| Startet von selbst? | ja | erst mit `subscribe` |

Im TV-Serien-Tutorial arbeiten beide zusammen: **Observables** holen die Daten vom Server. Der Service legt das Ergebnis in ein **Signal**. Die Komponenten lesen nur das Signal. So bleiben die Observables in `ShowApiService` und `ShowService`.

## 7. Die häufigsten Fehler

| Symptom | Ursache | Lösung |
|---|---|---|
| Es geht keine Anfrage ab. | Das Observable wurde nie abonniert: `this.api.getShows();` steht allein da. | `.subscribe(…)` aufrufen. |
| Der Spinner dreht sich endlos. | Es steht nur `next` im `subscribe`. Kommt ein Fehler, hört niemand zu. | Auch `error` behandeln und den Spinner dort ausschalten. |
| Dieselbe Anfrage geht doppelt ab. | Dasselbe Observable wurde zweimal abonniert. | Einmal abonnieren und das Ergebnis in einem Signal halten. |
| In der Konsole steht `Cannot read properties of undefined`. | Der Wert wird gelesen, bevor die Antwort da ist. | Zustand `lädt` berücksichtigen: Anfangswert im Signal, `@if` im Template. |
| Das Ergebnis von `get` lässt sich nicht wie ein Wert benutzen. | `get` liefert ein **Observable** der Antwort, nicht die Antwort. | Mit `subscribe` oder in `pipe` auf den Wert warten. |

## 8. Von Java nach TypeScript

| Java | TypeScript mit Observables |
|---|---|
| Beobachter-Muster: Listener anmelden | `subscribe({ next, error, complete })` |
| Listener-Schnittstelle mit mehreren Methoden | Objekt mit bis zu drei Funktionen |
| Listener entfernen | `subscription.unsubscribe()` |
| Streams verarbeiten (`map`, `filter`) | Operatoren in `pipe` (`map`, `filter`) |
| Ausnahme in einem `catch` abfangen | `catchError` im Strom |
