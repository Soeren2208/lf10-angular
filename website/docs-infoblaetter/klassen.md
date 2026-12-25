---
title: "Klassen in TypeScript"
sidebar_label: "Klassen"
slug: klassen
sidebar_position: 6
---

# Klassen in TypeScript

Klassen kennst du aus Java. In TypeScript sehen sie ähnlich aus, haben aber einige Eigenheiten. Dieses Infoblatt zeigt, was gleich ist und was anders.

## 1. Wann eine Klasse, wann ein Interface?

| Du willst … | Dann nimm … |
|---|---|
| ein Ding deiner Anwendung **mit seinem Verhalten** beschreiben, zum Beispiel ein `Ticket`, das weiß, ob es dringend ist | eine `class` |
| Daten **halten und verwalten**, zum Beispiel alle Tickets im `TicketService` | eine `class` |
| die **Form von Daten** beschreiben, **die von außen kommen**, zum Beispiel die JSON-Antwort eines Servers | ein `interface` |
| **Formulardaten** halten, zum Beispiel den Titel, den jemand gerade eintippt | ein einfaches Objekt: `{ title: '' }` |

Die Regel im Kurs: **Fachobjekte mit Verhalten sind Klassen. Daten von außen und Formulardaten sind einfache Objekte.** Ein Interface verschwindet beim Kompilieren, eine Klasse bleibt als Code erhalten. Interfaces lernst du im Tutorial zu den TV-Serien kennen. Auch die Bausteine, die du in Angular schreibst (Komponenten und Services), sind Klassen.

## 2. Aufbau

```ts
export class TicketCard {
  readonly ticket = input.required<Ticket>();         // Feld mit Anfangswert

  protected priorityText(): string {                  // Methode
    return PRIORITY_LABEL[this.ticket().priority];
  }
}

export class TicketService {
  constructor(private tickets: readonly Ticket[] = []) {}   // Konstruktor

  all(): readonly Ticket[] {                          // Methode
    return this.tickets;
  }
}
```

- **Felder** stehen am Anfang der Klasse. Sie haben einen Typ, und oft auch gleich einen Anfangswert.
- Der **Konstruktor** heißt immer `constructor`.
- **Methoden** schreibst du ohne das Wort `function`. Der Rückgabetyp steht hinter den Klammern.
- Auf Felder und Methoden der eigenen Klasse greifst du mit `this.` zu. Das Wort ist **immer nötig**, anders als in Java.
- **Sichtbarkeit:** `public` (Voreinstellung, das Wort kannst du weglassen), `protected` und `private`.

## 3. Konstruktor-Attribute

In Java schreibst du ein Feld, einen Konstruktor-Parameter und die Zuweisung. In TypeScript geht es in einem Schritt: Ein **Modifizierer** vor dem Konstruktor-Parameter (`private`, `public`, `protected` oder `readonly`) macht aus dem Parameter gleichzeitig ein **Feld** und weist es zu.

```ts
// ausführlich
class TicketService {
  private tickets: readonly Ticket[];
  constructor(tickets: readonly Ticket[] = []) {
    this.tickets = tickets;
  }
}

// kurz: dasselbe
class TicketService {
  constructor(private tickets: readonly Ticket[] = []) {}
}
```

Der Konstruktor bekommt dann einen leeren Körper `{}`. In älterem Angular-Code siehst du sie oft in Services und Komponenten. Heute holt man sich einen Service dort mit `inject(…)` in ein Feld.

## 4. `private` gibt es nur beim Schreiben

Wie alle Typinformationen verschwindet `private` beim Kompilieren. Der Compiler verbietet den Zugriff von außen, aber im laufenden JavaScript wäre er möglich. Echte Zugriffssperren gibt es mit `#`: `#tickets` ist auch zur Laufzeit nicht erreichbar. Für die meisten Programme genügt `private`.

## 5. Die Falle: `this` geht verloren

`this` bedeutet „das Objekt, auf dem die Methode aufgerufen wurde“. Gibst du eine Methode **ohne** ihr Objekt weiter, weiß sie nicht mehr, zu wem sie gehört:

```ts
sampleTickets.forEach(service.add);
// TypeError: Cannot read properties of undefined (reading 'tickets')
```

Zwei Auswege:

```ts
sampleTickets.forEach((ticket) => service.add(ticket));   // Pfeilfunktion drumherum
sampleTickets.forEach(service.add.bind(service));           // oder fest an das Objekt binden
```

Der Compiler meldet diesen Fehler nicht, er zeigt sich erst beim Ausführen. Die Pfeilfunktion drumherum ist der übliche Weg.

## 6. Von Java nach TypeScript

| Java | TypeScript |
|---|---|
| Felder mit Gettern und Settern | oft öffentliche Felder, geschützt mit `readonly` |
| Feld, Parameter und Zuweisung im Konstruktor | Konstruktor-Attribut: `constructor(private x: X) {}` |
| `this` ist optional | `this.` ist immer nötig |
| Methode weitergeben behält ihr Objekt | Methode weitergeben verliert `this` |
| Methoden überladen (gleicher Name, mehrere Implementierungen) | pro Name nur **eine** Implementierung, dafür optionale Parameter oder Union-Typen |
| `private` auch zur Laufzeit wirksam | `private` nur beim Schreiben, `#` auch zur Laufzeit |
| `implements` ist Pflicht | nicht nötig, die passende Form genügt (nur auf Wunsch zur Absicherung) |
