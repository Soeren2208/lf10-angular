---
title: "Signals: Werte, die Angular beobachten kann"
sidebar_label: "Signals"
slug: signals
sidebar_position: 7
---

import useBaseUrl from '@docusaurus/useBaseUrl';

# Signals: Werte, die Angular beobachten kann

In AB 03 erlebst du, warum eine Anzeige veralten kann und wie **Signals** das verhindern. Dieses Infoblatt ist zum Nachlesen: alles Wichtige über Signals an einer Stelle, mit Beispielen aus dem Ticket-Board.

Lieber als Präsentation mit drei Ausprobier-Folien, in etwa 30 Minuten? <a href={useBaseUrl('/praesentationen/signals-das-wichtigste/')} target="_blank" rel="noopener">Signals: das Wichtigste</a> (öffnet sich in einem neuen Tab). Dort kommt auch `effect` vor, den du in Tutorial 3 brauchst.

## 1. Wozu Signals?

Angular zeichnet eine Komponente nur neu, wenn es einen **Anlass** dafür kennt. Ein Klick im Template ist ein Anlass. Ein Timer oder eine Antwort vom Server ist keiner: Das Feld hat dann zwar einen neuen Wert, aber niemand hat es Angular gesagt. Neue Angular-Projekte laufen ohne die Bibliothek Zone.js, die früher solche Fälle beobachtet hat.

Ein **Signal** löst das. Es ist ein Behälter für einen Wert, in den Angular hineinschauen kann. Angular merkt sich, wer den Wert gelesen hat, und erneuert die Komponenten, die ihn benutzen, sobald er sich ändert.

Ein Bild dafür ist eine Tabellenkalkulation: Ein Signal ist eine Zelle mit einem Wert, ein `computed` (Abschnitt 4) ist eine Zelle mit einer Formel. Ändert sich eine Zelle, rechnen die Formeln, die auf sie zeigen, von selbst neu. Angular ist die Tabelle.

## 2. Anlegen, lesen, schreiben

```ts
const count = signal(0);        // anlegen, Startwert 0

count();                        // lesen: 0
count.set(5);                   // schreiben: der Wert ist jetzt 5
count.update((n) => n + 1);     // ändern: bekommt den alten Wert, liefert den neuen (6)
```

| Du willst … | Dann schreibst du … |
|---|---|
| ein Signal **anlegen** | `signal(startwert)`, den Typ leitet TypeScript ab |
| den Wert **lesen** | mit Klammern, wie einen Funktionsaufruf: `count()` |
| den Wert **ersetzen** | `count.set(neuerWert)` |
| den Wert aus dem **alten** berechnen | `count.update((alt) => neu)` |

Kann der Wert fehlen, gibst du den Typ selbst an: `signal<Ticket | undefined>(undefined)`.

Das **Lesen mit Klammern** ist der Punkt, an dem Angular mitbekommt, wer das Signal benutzt. Ohne Klammern liest du nicht den Wert, sondern das Signal selbst.

Im Ticket-Board stehen Signale als Felder der Klassen:

```ts
private readonly tickets = signal<readonly Ticket[]>(sampleTickets);   // im TicketService
protected readonly urgentOnly = signal(false);                         // im Board
```

Das Feld ist `readonly`: Es bekommt nie einen neuen Wert, **nur der Behälter ändert seinen Inhalt**. Dasselbe gilt für Felder, die du mit `const` anlegst.

## 3. Im Template lesen

Im Template liest du ein Signal genauso, mit Klammern:

```html
<input type="checkbox" [checked]="urgentOnly()" (change)="toggleUrgent()" />
<h3 class="card-title">{{ ticket().title }}</h3>
```

Ändert sich das Signal, erneuert Angular die Komponenten, die es gelesen haben, und nicht die ganze Seite. Das gilt auch, wenn die Änderung von einem Timer oder vom Server kommt.

## 4. `computed`: abgeleitete Werte

Ein Wert, den man aus anderen Signalen **berechnen** kann, ist ein **abgeleiteter** Wert. Dafür gibt es `computed`:

```ts
readonly sortedByPriority = computed(() => [...this.tickets()].sort((a, b) => a.priority - b.priority || a.id - b.id));
```

- `computed(() => …)` berechnet einen Wert aus Signalen. Es merkt sich, welche Signale darin gelesen wurden, und rechnet nur neu, wenn sich eines davon ändert. Sonst liefert es den gemerkten Wert.
- Du liest ein `computed` wie ein Signal, mit Klammern: `this.sortedByPriority()`.
- Du kannst es **nur lesen**, nicht beschreiben. Sein Wert ergibt sich immer aus den Signalen, von denen er abhängt. Es hat kein `set` und kein `update`.
- Es **darf kein Signal verändern**. Eine Formel in einer Tabellenkalkulation schreibt auch nicht in andere Zellen.

**Wann `computed`, wann `signal`?** Wenn du den Wert aus anderen Signalen berechnen kannst, nimm `computed`. Dann kann er nie vom Zustand abweichen, aus dem er entsteht. Nimm `signal` für den Zustand selbst, den du von außen änderst: ein Klick, eine Eingabe, eine Antwort vom Server.

## 5. Signals und Unveränderlichkeit

Ein Signal meldet eine Änderung, wenn es einen **anderen** Wert bekommt, also ein anderes Objekt oder eine andere Liste. Verändert man die Liste im Signal nur von innen, erfährt das Signal nichts davon:

```ts
this.tickets().push(neuesTicket);                          // Falsch: gleiche Liste, das Signal meldet nichts
this.tickets.update((alt) => [...alt, neuesTicket]);       // Richtig: neue Liste
this.tickets.update((alt) => alt.map((ticket) => (ticket.id === 3 ? ticket.withStatus('in Arbeit') : ticket)));
                                                           // Richtig: neue Liste mit einem ersetzten Ticket
```

Was dann auf der Seite passiert, hängt vom Anlass ab, und das macht den Fehler tückisch:

- Kommt die Änderung von einem Timer oder vom Server, ändert sich **nichts** auf der Seite.
- Kommt sie von einem Klick, zeichnet Angular die Komponente neu. Eine Stelle, die die Liste direkt liest, zeigt dann die neue Liste. Ein `computed`, das aus der Liste abgeleitet ist (zum Beispiel eine Anzahl), **rechnet nicht neu** und zeigt weiter den alten Wert. Die Seite widerspricht sich dann selbst.

Darum liefert `ticket.withStatus(…)` ein **neues** Ticket, und der `TicketService` baut bei jeder Änderung eine neue Liste. Warum das eine Gewohnheit ist, die sich auszahlt, steht im Infoblatt [Unveränderlich arbeiten](/infoblaetter/unveraenderlich).

## 6. Signals und die Bausteine von Angular

- **`input()` liefert ein Signal.** Darum schreibst du `ticket()` mit Klammern. Weil es ein Signal ist, kannst du daraus mit `computed` Werte ableiten, zum Beispiel `protected readonly priorityText = computed(() => PRIORITY_LABEL[this.ticket().priority])`. Es ist **nur lesbar**: Eine Komponente setzt ihren eigenen Eingang nicht selbst.
- **`output()` ist kein Signal.** Es ist ein Ausgang, über den eine Komponente mit `.emit(…)` etwas meldet.
- **Ein Service kann Signals halten.** Dann erneuern sich alle Komponenten, die sie lesen, wenn sich etwas ändert (AB 04). Damit sie es nicht von außen ändern, bleibt das Signal `private`. Gelesen wird über Methoden wie `all()` oder, ab dem Tutorial zu den TV-Serien, über `asReadonly()`: eine Sicht auf das Signal, die nur lesen kann.

## 7. Häufige Fehler

| Du siehst … | Das liegt wahrscheinlich daran |
|---|---|
| im Browser steht `[Signal (count): 5]` statt `5`, und der Compiler warnt (`NG8109`) | Im Template fehlen die Klammern: `{{ count }}` statt `{{ count() }}` |
| der Compiler meldet `set` oder `update` nicht gefunden | Du willst ein `computed` beschreiben. Schreibe in das Signal, aus dem es abgeleitet wird |
| die Anzeige ändert sich nicht, obwohl die Liste im Signal sich geändert hat, oder ein abgeleiteter Wert (`computed`) zeigt etwas anderes als die Liste | Die Liste wurde von innen verändert (`push`, `splice`). Ersetze sie durch eine Kopie (Abschnitt 5) |
| der Compiler meldet einen Typfehler bei `count = 5` | Das Feld ist ein Signal. Schreibe `count.set(5)` |
| ein Fehler beim Schreiben in einem `computed` | Ein `computed` darf nichts verändern. Verschiebe das Schreiben in eine Methode, die auf einen Klick oder eine Antwort reagiert |

## 8. Was du hier nicht brauchst

- **`effect(() => …)`** führt Code aus, wenn sich Signals ändern, zum Beispiel um etwas ins Protokoll zu schreiben oder ein Formular zurückzusetzen. Er kommt im Kurs einmal vor (Tutorial 03, AB 03). Meist ist ein `computed` die bessere Lösung: Was sich berechnen lässt, berechnest du. Ein `effect` ist für Dinge, die **geschehen** sollen.
- **Observables** sind ein verwandtes Mittel für Werte, die sich über die Zeit ändern. Ein Signal hat **immer** einen aktuellen Wert, den man lesen kann, ein Observable ist ein **Strom** von Werten, auf den man sich anmeldet. Sie kommen im TV-Serien-Tutorial dran und sind im Infoblatt [Observables](/infoblaetter/observables) erklärt.

## 9. Wo du Signals im Kurs triffst

| Wo | Was |
|---|---|
| AB 01 | `input()` liefert ein Signal, ohne dass es schon so heißt |
| AB 03, Aufgabe 3 und 4 | das Experiment, dann `signal`, `update` |
| AB 03, Aufgabe 5 | `computed` im `TicketService` und in der Karte |
| AB 04 | `computed` für die Detailansicht, ein Service mit einem Signal für alle Ansichten |
| TV-Serien, AB 01 | `asReadonly()` |
