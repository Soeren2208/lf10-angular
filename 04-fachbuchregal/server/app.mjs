// Mini-Server für das Fachbuchregal (Lernfeld 10, freie Übung): eine kleine REST-API ohne Abhängigkeiten.
// Die Daten liegen im Speicher. Ein Neustart setzt das Regal auf den Anfang zurück.
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// Titelbilder und Werk-Schlüssel stammen aus der Open Library (openlibrary.org). Ein Buch hat absichtlich keines von beiden.
const SEED = [
  { id: 1, title: 'Clean Code', author: 'Robert C. Martin', year: 2008, coverId: 8065615, workKey: '/works/OL17618370W', borrower: null },
  { id: 2, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', year: 1999, coverId: 10143650, workKey: '/works/OL5748544W', borrower: 'Aylin' },
  { id: 3, title: 'Design Patterns', author: 'Erich Gamma', year: 1995, coverId: 6601119, workKey: '/works/OL6030812W', borrower: null },
  { id: 4, title: 'Refactoring', author: 'Martin Fowler', year: 1999, coverId: 7087623, workKey: '/works/OL16551230W', borrower: null },
  { id: 5, title: 'Head First Design Patterns', author: 'Eric Freeman', year: 2004, coverId: 388950, workKey: '/works/OL16942701W', borrower: null },
  { id: 6, title: 'Code Complete', author: 'Steve McConnell', year: 1993, coverId: 461500, workKey: '/works/OL2722063W', borrower: 'Torben' },
  { id: 7, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', year: 2009, coverId: 7082166, workKey: '/works/OL15444205W', borrower: null },
  { id: 8, title: 'Computer Networks', author: 'Andrew S. Tanenbaum', year: 1981, coverId: 9378629, workKey: '/works/OL1970691W', borrower: null },
  { id: 9, title: 'HiTec Coding-Richtlinien', author: 'HiTec GmbH', year: null, coverId: null, workKey: null, borrower: null },
];

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const normalize = (text) => text.trim().toLowerCase();
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const numberOrNull = (value) => (Number.isInteger(value) ? value : null);

/**
 * Baut den Server. Optionen:
 *   delay        Verzögerung jeder Antwort in Millisekunden (zeigt den Ladezustand)
 *   failureRate  Anteil der Anfragen (0 bis 1), die mit 503 scheitern (zum Üben von „Erneut versuchen“)
 *   random       Zufallsquelle, nur für Tests austauschbar
 */
export function createApp({ delay = 0, failureRate = 0, random = Math.random } = {}) {
  let books = SEED.map((book) => ({ ...book }));
  let nextId = Math.max(...SEED.map((book) => book.id)) + 1; // eine vergebene Nummer wird nie wieder vergeben

  function send(res, status, body) {
    if (body === undefined) {
      res.writeHead(status, CORS);
      res.end();
      return;
    }
    res.writeHead(status, { ...CORS, 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }

  const fail = (res, status, message) => send(res, status, { status, message });

  async function readJson(req) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return undefined;
    }
  }

  async function addBook(req, res) {
    const body = await readJson(req);
    if (body === undefined) return fail(res, 400, 'Der Anfragekörper ist kein gültiges JSON.');
    const title = text(body?.title);
    const author = text(body?.author);
    if (!title) return fail(res, 400, 'Der Titel darf nicht leer sein.');
    if (!author) return fail(res, 400, 'Der Autor darf nicht leer sein.');
    const workKey = text(body.workKey) || null;
    const duplicate = books.some((book) =>
      workKey ? book.workKey === workKey : normalize(book.title) === normalize(title) && normalize(book.author) === normalize(author),
    );
    if (duplicate) return fail(res, 409, 'Dieses Buch steht schon im Regal.');
    // Testfall für den Unterricht: Dieser Titel löst einen Serverfehler aus.
    if (normalize(title) === 'fehler') return fail(res, 500, 'Interner Serverfehler.');
    const book = { id: nextId++, title, author, year: numberOrNull(body.year), coverId: numberOrNull(body.coverId), workKey, borrower: null };
    books.push(book);
    res.setHeader('location', `/api/books/${book.id}`);
    send(res, 201, book);
  }

  async function lend(req, res, book) {
    const body = await readJson(req);
    if (body === undefined) return fail(res, 400, 'Der Anfragekörper ist kein gültiges JSON.');
    const borrower = text(body?.borrower);
    if (!borrower) return fail(res, 400, 'Bitte gib einen Namen an.');
    if (borrower.length > 50) return fail(res, 400, 'Der Name darf höchstens 50 Zeichen lang sein.');
    if (book.borrower !== null) return fail(res, 409, `Das Buch ist schon an ${book.borrower} ausgeliehen.`);
    // Testfall für den Unterricht: Dieser Name löst einen Serverfehler aus.
    if (normalize(borrower) === 'fehler') return fail(res, 500, 'Interner Serverfehler.');
    book.borrower = borrower;
    send(res, 200, book);
  }

  async function handle(req, res) {
    if (req.method === 'OPTIONS') return send(res, 204);
    if (delay > 0) await sleep(delay);
    if (failureRate > 0 && random() < failureRate) {
      return fail(res, 503, 'Der Server ist gerade überlastet. Bitte versuche es gleich noch einmal.');
    }

    const { pathname } = new URL(req.url ?? '/', 'http://localhost');
    const match = /^\/api\/books(?:\/([^/]+)(\/loan)?)?$/.exec(pathname);
    if (!match) return fail(res, 404, 'Diese Adresse gibt es nicht.');
    const [, idText, loanPath] = match;

    if (idText === undefined) {
      if (req.method === 'GET') return send(res, 200, books);
      if (req.method === 'POST') return addBook(req, res);
      return fail(res, 405, 'Diese Methode ist hier nicht erlaubt.');
    }

    const id = Number(idText);
    const book = Number.isInteger(id) ? books.find((entry) => entry.id === id) : undefined;
    if (!book) return fail(res, 404, 'Dieses Buch gibt es nicht.');

    if (loanPath) {
      if (req.method === 'PUT') return lend(req, res, book);
      if (req.method === 'DELETE') {
        if (book.borrower === null) return fail(res, 409, 'Das Buch ist gar nicht ausgeliehen.');
        book.borrower = null;
        return send(res, 200, book);
      }
      return fail(res, 405, 'Diese Methode ist hier nicht erlaubt.');
    }

    if (req.method === 'GET') return send(res, 200, book);
    if (req.method === 'DELETE') {
      if (book.borrower !== null) return fail(res, 409, 'Ein ausgeliehenes Buch kann nicht aussortiert werden.');
      books = books.filter((entry) => entry.id !== id);
      return send(res, 204);
    }
    return fail(res, 405, 'Diese Methode ist hier nicht erlaubt.');
  }

  return createServer((req, res) => {
    handle(req, res).catch(() => fail(res, 500, 'Interner Serverfehler.'));
  });
}
