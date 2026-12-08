import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { createApp } from '../app.mjs';

let server;
let base;

async function start(options) {
  server = createApp(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/api/books`;
}
const stop = () => new Promise((resolve) => server.close(resolve));
const call = (path = '', method = 'GET', body) =>
  fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });

describe('Fachbuchregal-API', () => {
  beforeEach(async () => {
    if (server?.listening) await stop();
    await start();
  });
  after(async () => {
    if (server?.listening) await stop();
  });

  it('liefert alle Bücher mit allen Feldern', async () => {
    const response = await call();
    const books = await response.json();
    assert.equal(response.status, 200);
    assert.equal(books.length, 9);
    assert.deepEqual(Object.keys(books[0]).sort(), ['author', 'borrower', 'coverId', 'id', 'title', 'workKey', 'year']);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
  });

  it('enthält ein Buch ohne Titelbild und zwei ausgeliehene', async () => {
    const books = await (await call()).json();
    assert.equal(books.filter((b) => b.coverId === null).length, 1);
    assert.equal(books.filter((b) => b.borrower !== null).length, 2);
  });

  it('liefert ein Buch oder 404', async () => {
    assert.equal((await call('/3')).status, 200);
    assert.equal((await call('/999')).status, 404);
    assert.equal((await call('/abc')).status, 404);
  });

  it('legt ein Buch an und vergibt eine neue Nummer', async () => {
    const response = await call('', 'POST', { title: ' Neues Buch ', author: 'Jemand', workKey: '/works/OL1W', coverId: 5, year: 2020 });
    const book = await response.json();
    assert.equal(response.status, 201);
    assert.equal(response.headers.get('location'), '/api/books/10');
    assert.deepEqual(book, { id: 10, title: 'Neues Buch', author: 'Jemand', year: 2020, coverId: 5, workKey: '/works/OL1W', borrower: null });
  });

  it('lehnt leere Angaben ab (400) und doppelte Bücher (409)', async () => {
    assert.equal((await call('', 'POST', { title: '  ', author: 'x' })).status, 400);
    assert.equal((await call('', 'POST', { title: 'x', author: '' })).status, 400);
    const sameWork = await call('', 'POST', { title: 'Anderer Titel', author: 'x', workKey: '/works/OL17618370W' });
    assert.equal(sameWork.status, 409);
    assert.equal((await sameWork.json()).message, 'Dieses Buch steht schon im Regal.');
    assert.equal((await call('', 'POST', { title: 'hitec coding-richtlinien', author: 'HiTec GmbH' })).status, 409);
  });

  it('leiht aus und gibt zurück', async () => {
    const lent = await call('/1/loan', 'PUT', { borrower: 'Sam' });
    assert.equal(lent.status, 200);
    assert.equal((await lent.json()).borrower, 'Sam');
    const returned = await call('/1/loan', 'DELETE');
    assert.equal(returned.status, 200);
    assert.equal((await returned.json()).borrower, null);
  });

  it('lehnt Ausleihen ab: leer (400), schon verliehen (409), nicht verliehen (409)', async () => {
    assert.equal((await call('/1/loan', 'PUT', { borrower: ' ' })).status, 400);
    const conflict = await call('/2/loan', 'PUT', { borrower: 'Sam' });
    assert.equal(conflict.status, 409);
    assert.equal((await conflict.json()).message, 'Das Buch ist schon an Aylin ausgeliehen.');
    assert.equal((await call('/1/loan', 'DELETE')).status, 409);
  });

  it('hat einen Testfall für den Serverfehler', async () => {
    assert.equal((await call('/1/loan', 'PUT', { borrower: 'Fehler' })).status, 500);
    assert.equal((await call('', 'POST', { title: 'Fehler', author: 'x' })).status, 500);
  });

  it('sortiert ein Buch aus, aber kein verliehenes', async () => {
    assert.equal((await call('/2', 'DELETE')).status, 409);
    assert.equal((await call('/1', 'DELETE')).status, 204);
    assert.equal((await call('/1')).status, 404);
    const created = await (await call('', 'POST', { title: 'Neu', author: 'x' })).json();
    assert.equal(created.id, 10);
  });

  it('beantwortet die Vorabfrage des Browsers und unbekannte Adressen', async () => {
    assert.equal((await call('/1', 'OPTIONS')).status, 204);
    assert.equal((await call('/1/other')).status, 404);
  });

  it('kann künstlich scheitern', async () => {
    await stop();
    await start({ failureRate: 1 });
    assert.equal((await call()).status, 503);
  });
});
