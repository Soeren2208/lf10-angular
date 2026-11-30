---
title: "DTO und Modell: zwei Typen für dieselbe Serie"
sidebar_label: "DTO und Modell"
slug: dto-und-modell
sidebar_position: 10
---

# DTO und Modell: zwei Typen für dieselbe Serie

Im TV-Serien-Tutorial gibt es für eine Serie **mehrere** Typen: `ShowDto`, `CreateShowDto`, `UpdateShowDto`, `Show`. Das wirkt zuerst wie doppelte Arbeit. Dieses Infoblatt erklärt, warum die Typen getrennt sind und wann das lohnt.

## 1. Zwei Welten

Eine Serie lebt an zwei Orten:

- **Auf der Leitung**: als JSON-Text, wie der Server ihn schickt und erwartet. Das Format bestimmt der Server.
- **In deiner Anwendung**: als Objekt, mit dem die Oberfläche arbeitet. Die Form bestimmst du.

Beide dürfen **verschieden** aussehen, und sie ändern sich aus **verschiedenen Gründen**: Der Server benennt ein Feld um oder schickt ein neues. Deine Anwendung braucht eine Regel, zum Beispiel „sind zwei Titel gleich?“. Würden beide denselben Typ benutzen, müsstest du bei jeder Änderung auf einer Seite an der anderen mitändern.

| | DTO | Modell |
|---|---|---|
| Steht für | die Form der Daten **auf der Leitung** | die Sache, **wie die Anwendung sie versteht** |
| Im Tutorial | `ShowDto`, `CreateShowDto`, `UpdateShowDto`, `TvmazeShowDto` | `Show`, `ShowDetails` |
| Wird in TypeScript | ein `interface` | eine `class` |
| Hat Verhalten? | nein, nur Felder | ja, kleine Regeln (`sameTitleAs`) |
| Ändert sich, wenn … | der Server sein Format ändert | die Anwendung etwas anderes braucht |

DTO steht für *Data Transfer Object*: ein Objekt, das Daten **transportiert** und sonst nichts kann.

## 2. Das DTO: so kommt es an

```ts
export interface ShowDto {
  id: number;
  title: string;
}
```

Ein `interface` verschwindet beim Kompilieren. Es ist eine **Behauptung** an TypeScript: „So sieht das aus, was ich bekomme.“ Beim Abrufen schreibst du `http.get<ShowDto[]>(url)`, und der Compiler glaubt dir. **Geprüft wird nichts.** Schickt der Server etwas anderes, merkt es der Compiler nicht, der Fehler zeigt sich erst im Browser.

Das JSON, das ankommt, ist ein einfaches Objekt **ohne Methoden**. Es ist keine Instanz einer Klasse, auch wenn der Typ so aussieht.

## 3. Das Modell: so arbeitet die Anwendung damit

```ts
export class Show {
  constructor(
    readonly id: number,
    readonly title: string,
  ) {}

  static fromDto(dto: ShowDto): Show {
    return new Show(dto.id, dto.title);
  }

  sameTitleAs(title: string): boolean {
    return normalize(this.title) === normalize(title);
  }
}
```

Die Klasse hat zwei Aufgaben: Sie **hält** die Daten, die die Anwendung braucht, und sie **kennt die Regeln** zu ihnen. „Wann sind zwei Titel gleich?“ steht an **einer** Stelle, in `Show`. Die Liste, das Formular und die Prüfregel rufen sie nur auf. Ein `ShowDto` aus dem JSON könnte das nicht, es hat keine Methoden.

## 4. Der Umwandler: `fromDto`

Zwischen beiden steht eine Funktion, die aus dem DTO das Modell macht: `Show.fromDto(dto)`. Sie ist die **einzige Stelle**, die die Form des Servers kennt. Der Rest der Anwendung sieht nur `Show`.

Das lohnt sich besonders, wenn die beiden Formen **nicht gleich** sind. Bei TVmaze sieht es so aus:

```ts
// TVmaze schickt ein verschachteltes Objekt mit viel Inhalt, oder null:
// { name, summary, premiered: "2013-03-03", image: { medium, original } | null, … }

static fromDto(dto: TvmazeShowDto): ShowDetails {
  return new ShowDetails(dto.name, dto.summary, dto.image?.medium ?? null, dto.premiered?.slice(0, 4) ?? null);
}
```

Die Anwendung bekommt `imageUrl` (eine Adresse oder `null`) und `year` (vier Ziffern oder `null`). Ob TVmaze sein Format ändert, betrifft nur diese Zeile. `?.` und `??` sind im Infoblatt [Typen](/infoblaetter/typen) erklärt.

## 5. Eine Richtung, ein DTO

Daten fließen in **zwei Richtungen**, und in jeder können die Felder anders sein:

| Richtung | Beispiel | Felder |
|---|---|---|
| **vom Server** zur Anwendung | `ShowDto` | `id` und `title` |
| **von der Anwendung** zum Server, beim Anlegen | `CreateShowDto` | nur `title`, **die Nummer vergibt der Server** |
| **von der Anwendung** zum Server, beim Ändern | `UpdateShowDto` | nur `title`, die Nummer steht in der Adresse |

`CreateShowDto` und `UpdateShowDto` sehen heute gleich aus. Sie bleiben **getrennt**, weil sie verschiedene Anfragen beschreiben: Käme beim Ändern später ein Feld dazu, das es beim Anlegen nicht gibt, ändert sich nur ein Typ.

Das Muster ist bei einer REST-API üblich. Auch in Java-Backends, zum Beispiel mit Spring, trennt man die Daten, die eine Schnittstelle schickt und empfängt, von den Objekten, mit denen das Programm arbeitet.

## 6. Wann reicht ein Typ?

Zwei Typen kosten Schreibarbeit. Sie lohnen sich, wenn mindestens eines davon stimmt:

- Die Anwendung hat **Regeln** zu den Daten (`sameTitleAs`).
- Die Form des Servers ist **unbequem** (verschachtelt, `null`, Textformate wie Datum).
- Die Daten gehen in **beide Richtungen** mit verschiedenen Feldern.
- Du willst dich von **Änderungen** des Servers abschirmen.

Ist das nicht der Fall, zum Beispiel bei einer ganz einfachen Liste, die nur angezeigt wird, genügt oft das DTO allein. Im Tutorial ist es aus **Übungsgründen** konsequent getrennt, weil du das Muster an einem kleinen Beispiel lernen sollst.

## 7. Die häufigsten Fehler

| Symptom | Ursache | Lösung |
|---|---|---|
| `x.sameTitleAs is not a function` | Das Objekt kommt direkt aus dem JSON, es ist ein DTO und keine `Show`-Instanz. | Mit `Show.fromDto` umwandeln, bevor du es weiterreichst. |
| Der Compiler ist zufrieden, im Browser fehlt ein Feld. | Das DTO beschreibt das JSON falsch. `get<ShowDto>` prüft nichts. | DTO mit der echten Antwort vergleichen, zum Beispiel im Reiter **Netzwerk**. |
| Du änderst ein Feld in `Show` und nichts geschieht. | Die Felder sind `readonly`. Eine Serie wird **ersetzt**, nicht geändert. | Eine neue `Show` erzeugen. |
| Der Compiler meldet ein Feld als `null`-möglich, und du willst es einfach benutzen. | Das DTO sagt `string \| null`, weil der Server manchmal nichts schickt. | In `fromDto` mit `?.` und `??` einen sicheren Wert bauen, nicht überall prüfen. |
