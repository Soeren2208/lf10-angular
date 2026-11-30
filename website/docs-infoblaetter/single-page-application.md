---
title: "Single Page Application: eine Seite, viele Ansichten"
sidebar_label: "Single Page Application"
slug: single-page-application
sidebar_position: 8
---

# Single Page Application: eine Seite, viele Ansichten

In AB 04 bekommt die Anwendung neben dem Board eine zweite Ansicht: die Detailansicht eines Tickets. Dabei wechselst du die Adresse im Browser, und trotzdem lädt die Seite nicht neu. Dieses Infoblatt erklärt, was dabei passiert und warum Angular-Anwendungen so gebaut werden.

## 1. Der klassische Weg: jede Adresse ein Dokument

Bei einer klassischen Webseite ist jede Adresse ein eigenes HTML-Dokument. So wurden Webseiten lange gebaut, und viele Seiten im Netz arbeiten bis heute so:

1. Du klickst auf einen Link.
2. Der Browser fragt den Server nach dieser Adresse.
3. Der Server baut das **ganze** HTML der Seite und schickt es.
4. Der Browser **wirft die alte Seite weg** und baut die neue von Grund auf. Kopfzeile, Navigation, Stile und Skripte werden mit neu geladen, auch wenn sie gleich geblieben sind.

Alles, was nur im Browser lebt, geht dabei verloren: Eingaben in Formularfeldern, die Scrollposition, Variablen im JavaScript.

## 2. Der Weg der Single Page Application

Eine **Single Page Application** (SPA) lädt **ein einziges Dokument**. Es ist fast leer: In ihm steht nur ein Platz für die Anwendung, bei Angular `<app-root>`. Dazu kommt das JavaScript, das die Anwendung enthält. Danach läuft die Anwendung im Browser:

- Wechselst du die Adresse, **fragt der Browser den Server nicht nach einem neuen Dokument**. Der **Router** der Anwendung sieht die neue Adresse und tauscht die Komponente aus: Er zeigt `TicketDetail` statt `TicketBoard`.
- Die Adresse in der Adresszeile wird dabei vom Router angepasst, über den Browser-Verlauf. Deshalb funktionieren Lesezeichen, der Zurück-Knopf und das Weitergeben von Links trotzdem.
- Daten holt die Anwendung nur, wenn sie welche braucht, meist als JSON von einer REST-API. Das ist die API, wie du sie mit Spring baust.

„Single Page“ heißt also: Es gibt **eine** Seite (ein Dokument). Die „Seiten“, die der Benutzer sieht, sind Ansichten in dieser einen Seite.

## 3. Ausprobieren

Links siehst du dieselbe Anwendung klassisch gebaut, rechts als SPA. Klicke bei einem Ticket auf **Öffnen** und beobachte, was orange blinkt.

<SpaVergleich />

1. **Wechsle die Ansicht.** Klicke links und rechts bei #4 auf „Öffnen“. Was blinkt links, was rechts? Was steht danach unter „Dokumente geladen“?
2. **Probiere den Zustand aus.** Tippe in beiden Fenstern etwas in das Feld „Notiz“ und klicke dann auf „Öffnen“. Wo steht die Notiz noch?
3. **Lass die Verbindung langsam werden.** Setze den Haken „Langsame Verbindung“ und wechsle in beiden Fenstern die Ansicht. Wo musst du warten?
4. **Lade neu.** Klicke in beiden Fenstern auf „F5“. Was verändert sich in der Anzeige darunter, und was bedeutet das für die Notiz?

<details>
<summary>Was du sehen solltest</summary>

1. Links blinkt die **ganze Seite**, rechts nur der **Inhalt** unter der Kopfzeile. Links zählt „Dokumente geladen“ mit, rechts bleibt es bei 1.
2. Rechts bleibt die Notiz stehen, denn die Kopfzeile wurde nie ersetzt. Links ist sie weg, denn die Seite wurde neu gebaut.
3. Links wartest du bei **jedem** Wechsel. Rechts wechselt die Ansicht sofort, denn alles Nötige ist schon im Browser.
4. Bei F5 lädt auch die SPA alles von vorn. Sie überträgt dabei **mehr** als die klassische Seite, und die Notiz ist auch rechts weg: Neuladen startet die Anwendung von vorn.

</details>

## 4. Was das für deine Anwendung heißt

- **Der Zustand überlebt den Wechsel, solange er nicht in einer Komponente liegt.** Der Router zerstört die Komponente, die er austauscht. Dein Board verliert dabei sein Signal `urgentOnly`, und das Signal `tickets`, wenn es dort liegt. Ein **Service** gehört dagegen der Anwendung, nicht einer Komponente, und lebt so lange wie die Anwendung. Das erlebst du in AB 04.
- **Neuladen (F5) startet die Anwendung von vorn.** Ohne Server, der die Daten speichert, ist danach wieder alles beim Anfang. Darum steht in AB 03: „Die Änderungen gelten nur, solange die Seite offen ist.“
- **Eine direkt eingegebene Adresse muss trotzdem klappen.** Gibst du `/tickets/4` in die Adresszeile ein, fragt der Browser den Server danach. Der Server muss dann **immer dasselbe Dokument** schicken (die Startseite). Der Router zeigt danach die passende Ansicht. Der Entwicklungsserver (`npm start`) macht das schon. Einen eigenen Server, zum Beispiel mit Spring oder nginx, musst du dafür einstellen.

## 5. Vor- und Nachteile

| | Single Page Application | klassische Seite |
|---|---|---|
| **Wechsel zwischen Ansichten** | sofort, nur der Inhalt ändert sich | jedes Mal ein Ladevorgang |
| **Zustand im Browser** | bleibt erhalten (Eingaben, Service) | geht bei jedem Wechsel verloren |
| **Erster Aufruf** | **größer**: Das JavaScript der ganzen Anwendung kommt auf einmal | klein, nur die eine Seite |
| **Suchmaschinen und Link-Vorschau** | brauchen Zusatzmaßnahmen, denn das erste Dokument ist fast leer | funktionieren von selbst |
| **Ohne JavaScript** | zeigt nichts | zeigt den Inhalt |
| **Aufteilung** | Frontend und Backend (REST-API) sind getrennt und einzeln austauschbar | Server liefert die fertige Seite, beides hängt zusammen |
| **Typisch für** | Anwendungen, in denen man arbeitet: Verwaltung, Tickets, Mail | Inhalte, die gefunden werden sollen: Nachrichten, Doku, Shops mit vielen Einzelseiten |

Es gibt Mischformen. Angular kann zum Beispiel die erste Seite vorab auf dem Server rendern (Server-Side Rendering) und danach als SPA weiterlaufen. Das mildert die Nachteile beim ersten Aufruf und bei Suchmaschinen und ist nicht Stoff dieses Kurses.

## 6. Selbst nachmessen

Die Simulation zeigt ein Modell mit Beispielwerten. Echte Werte siehst du in den Entwicklerwerkzeugen des Browsers (**F12**, Reiter **Netzwerk**). In AB 04, Aufgabe 1 prüfst du es in deinem eigenen Projekt.

Mehr zum Begriff: [Single-page application im MDN-Glossar](https://developer.mozilla.org/en-US/docs/Glossary/SPA) (englisch).
