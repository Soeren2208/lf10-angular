# Fachbuchregal-Server (LF10, freie Übung)

Eine kleine REST-API für das Fachbuchregal. Nur Node.js, keine Pakete, kein Docker.

```powershell
npm start
```

Der Server läuft auf `http://localhost:3000/api/books`. Beenden mit **Strg + C**. Die Daten liegen im Speicher, ein Neustart setzt das Regal zurück.

| Befehl | Wirkung |
|---|---|
| `npm start` | normaler Betrieb |
| `npm run slow` | jede Antwort 1,5 Sekunden später (Ladeanzeige prüfen) |
| `npm run flaky` | etwa 40 % der Anfragen scheitern mit 503 („Erneut versuchen“ prüfen) |
| `npm test` | Tests des Servers |

## Schnittstelle

Ein Buch:

```json
{
  "id": 2,
  "title": "The Pragmatic Programmer",
  "author": "Andrew Hunt",
  "year": 1999,
  "coverId": 10143650,
  "workKey": "/works/OL5748544W",
  "borrower": "Aylin"
}
```

`year`, `coverId`, `workKey` und `borrower` können `null` sein. `borrower: null` heißt: Das Buch steht im Regal. `coverId` und `workKey` verweisen auf die Open Library.

| Anfrage | Rumpf | Antwort | Fehler |
|---|---|---|---|
| `GET /api/books` | – | `200`, alle Bücher | |
| `GET /api/books/{id}` | – | `200`, ein Buch | `404` |
| `POST /api/books` | `title`, `author`, optional `year`, `coverId`, `workKey` | `201`, das neue Buch | `400` Angabe leer, `409` steht schon im Regal |
| `PUT /api/books/{id}/loan` | `borrower` | `200`, das Buch | `400` Name leer, `404`, `409` schon ausgeliehen |
| `DELETE /api/books/{id}/loan` | – | `200`, das Buch | `404`, `409` nicht ausgeliehen |
| `DELETE /api/books/{id}` | – | `204` | `404`, `409` Buch ist ausgeliehen |

Jede Fehlerantwort sieht so aus:

```json
{ "status": 409, "message": "Das Buch ist schon an Aylin ausgeliehen." }
```

Zum Ausprobieren von Serverfehlern: der Name `Fehler` beim Ausleihen und der Titel `Fehler` beim Anlegen lösen `500` aus.
