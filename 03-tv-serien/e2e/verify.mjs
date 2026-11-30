// Browser-Test für die Musterlösung von Tutorial 03: führt die Abläufe aus den Arbeitsblättern durch.
// Aufruf über build-solution.mjs. Allein: node verify.mjs --stage=ab01 [--node26]
// (das Projekt in ../solution-<stage> muss gebaut sein)
//
// Der Test startet den Mini-Server (Repo lf10-tvshows-api, Port 3000) und die Anwendung (Port 4330).
// Fehlerfälle werden im Browser nachgestellt (page.route), damit sie sich gezielt auslösen lassen.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const stageArg = process.argv.find((arg) => arg.startsWith('--stage='));
const stage = stageArg ? stageArg.slice('--stage='.length) : null;
const solution = join(here, '..', `solution-${stage}`);
const prefix = process.argv.includes('--node26') ? 'npx -y -p node@26 ' : '';
const api = process.env.TVSHOWS_API ?? resolve(here, '..', '..', '..', 'lf10-tvshows-api');
const PORT = 4330;
const BASE = `http://127.0.0.1:${PORT}`;
// Windows: Edge ist vorhanden. Anderswo: BROWSER_CHANNEL=chrome setzen.
const channel = process.env.BROWSER_CHANNEL || (process.platform === 'win32' ? 'msedge' : 'chrome');

if (!existsSync(join(api, 'server.mjs'))) {
  console.error(`Der Mini-Server wurde nicht gefunden: ${api}\nLege das Repo lf10-tvshows-api daneben oder setze TVSHOWS_API.`);
  process.exit(1);
}

let failures = 0;
const check = (ok, text) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${text}`);
  if (!ok) failures++;
};

// --- Server und Anwendung starten -----------------------------------------------------------------
const processes = [];
function start(command, cwd) {
  const child = spawn(command, { cwd, shell: true, stdio: 'ignore' });
  processes.push(child);
  return child;
}
function stopAll() {
  for (const child of processes) {
    if (process.platform === 'win32') spawnSync(`taskkill /pid ${child.pid} /T /F`, { shell: true, stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
}
process.on('exit', stopAll);

start('node server.mjs --port=3000', api);
start(`${prefix}npm start -- --port ${PORT} --host 127.0.0.1`, solution);

async function waitFor(url, what) {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* noch nicht bereit */
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`${what} ist nicht angesprungen.`);
}
await waitFor('http://127.0.0.1:3000/api/shows', 'Der Mini-Server');
await waitFor(BASE, 'Der Entwicklungsserver');

const browser = await chromium.launch({ channel, headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const problems = [];
page.on('pageerror', (error) => problems.push('Seitenfehler: ' + error.message));
page.on('console', (message) => {
  if (message.type() === 'error') problems.push('Konsole: ' + message.text());
});

const API_PATTERN = '**/api/shows';
const ids = async () => (await page.locator('tbody tr td:first-child').allInnerTexts()).join(',');
const titles = async () => (await page.locator('tbody tr td:nth-child(2)').allInnerTexts()).join('|');

/** Lässt die Antwort des Servers um ms Millisekunden warten. */
async function slowDown(ms) {
  await page.route(API_PATTERN, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue();
  });
}
async function open() {
  await page.goto(BASE);
  await page.waitForSelector('h1');
}

// =================================================================================================
//  AB 01: Serien anzeigen
// =================================================================================================
async function checksAb01() {
  console.log('\nAB 01: Serien anzeigen');
  await slowDown(900);
  await open();
  check((await page.title()) === 'TV-Serien', 'Der Seitentitel lautet „TV-Serien“');
  check((await page.locator('html').getAttribute('lang')) === 'de', 'Die Seitensprache ist Deutsch');
  check((await page.locator('h1').innerText()) === 'TV-Serien', 'Die Überschrift lautet „TV-Serien“');
  check(await page.locator('.spinner-border').isVisible(), 'NA11: Während des Ladens dreht sich der Spinner');
  check((await page.locator('tbody tr').count()) === 0, 'Während des Ladens stehen noch keine Serien in der Tabelle');
  await page.waitForSelector('tbody tr');
  check(!(await page.locator('.spinner-border').isVisible()), 'NA11: Nach dem Laden ist der Spinner weg');
  check((await ids()) === '1,2,3,4', `NA1: Die Ids 1 bis 4 stehen da (${await ids()})`);
  check((await titles()) === 'Vikings|Friends|Downton Abbey|The Witcher', `NA1: Die vier Titel stehen da (${await titles()})`);
  const headers = (await page.locator('thead th').allInnerTexts()).join('|');
  check(headers === 'Id|Serientitel', `Die Spaltenköpfe lauten „Id“ und „Serientitel“ (${headers})`);
  const bootstrap = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bs-body-font-family').trim());
  check(bootstrap.length > 0, 'Bootstrap ist eingebunden (Stile sind da)');
  check(await page.locator('table.table-striped').isVisible(), 'Die Tabelle ist gestreift (Bootstrap-Klassen)');
  check(problems.length === 0, `Keine Fehler im Browser (${problems.length ? problems.join(' | ') : 'sauber'})`);

  // Bekannte Lücke, die AB 02 schließt: Ohne Server dreht sich der Spinner endlos.
  await page.unroute(API_PATTERN);
  await page.route(API_PATTERN, (route) => route.abort('connectionrefused'));
  await open();
  await page.waitForTimeout(800);
  check(await page.locator('.spinner-border').isVisible(), 'Ohne Server dreht sich der Spinner immer weiter (das behebt AB 02)');
  check((await page.locator('.alert').count()) === 0, 'Ohne Server gibt es noch keine Meldung (das behebt AB 02)');
}

// =================================================================================================
//  AB 02: Wenn etwas schiefgeht
// =================================================================================================
async function checksAb02() {
  console.log('\nAB 02: Wenn etwas schiefgeht');
  await open();
  await page.waitForSelector('tbody tr');
  check((await ids()) === '1,2,3,4', 'Der Normalfall funktioniert weiter: vier Serien');
  check((await page.locator('.alert').count()) === 0, 'Im Normalfall steht keine Fehlermeldung da');
  const normalProblems = problems.length;
  check(normalProblems === 0, `Keine Fehler im Browser im Normalfall (${problems.join(' | ') || 'sauber'})`);

  // Server nicht erreichbar
  await page.route(API_PATTERN, (route) => route.abort('connectionrefused'));
  await open();
  await page.waitForSelector('.alert');
  check((await page.locator('.alert span').innerText()) === 'Der Server ist nicht erreichbar. Läuft er?', 'A_1: Ohne Server steht die Meldung „Der Server ist nicht erreichbar. Läuft er?“');
  check(!(await page.locator('.spinner-border').isVisible()), 'A_1: Bei einem Fehler dreht sich der Spinner nicht mehr');
  check((await page.locator('tbody tr').count()) === 0, 'Bei einem Fehler stehen keine Serien in der Tabelle');
  check(await page.getByRole('button', { name: 'Erneut versuchen' }).isVisible(), 'A_3: Der Knopf „Erneut versuchen“ ist da');

  // Serverfehler (503)
  await page.unroute(API_PATTERN);
  await page.route(API_PATTERN, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ status: 503, message: 'überlastet' }) }));
  await open();
  await page.waitForSelector('.alert');
  check((await page.locator('.alert span').innerText()) === 'Auf dem Server ist etwas schiefgegangen. Versuche es gleich noch einmal.', 'A_2: Bei einem Serverfehler steht die Meldung „Auf dem Server ist etwas schiefgegangen …“');

  // Erneut versuchen: erst langsam (Spinner, Meldung weg), dann erfolgreich
  await page.unroute(API_PATTERN);
  await slowDown(900);
  await page.getByRole('button', { name: 'Erneut versuchen' }).click();
  await page.waitForTimeout(250);
  check(await page.locator('.spinner-border').isVisible(), 'A_5: Beim erneuten Laden dreht sich der Spinner');
  check((await page.locator('.alert').count()) === 0, 'A_4: Beim erneuten Laden ist die Meldung weg');
  await page.waitForSelector('tbody tr');
  check((await ids()) === '1,2,3,4', 'A_3: „Erneut versuchen“ lädt die Serien (jetzt klappt es)');
  check((await page.locator('.alert').count()) === 0, 'A_4: Nach dem Erfolg bleibt die Meldung weg');
  check(!(await page.locator('.spinner-border').isVisible()), 'Nach dem Laden ist der Spinner weg');

  // Der erneute Versuch kann wieder scheitern
  await page.unroute(API_PATTERN);
  await page.route(API_PATTERN, (route) => route.abort('connectionrefused'));
  await open();
  await page.waitForSelector('.alert');
  await page.unroute(API_PATTERN);
  await page.route(API_PATTERN, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
  await page.getByRole('button', { name: 'Erneut versuchen' }).click();
  await page.waitForTimeout(300);
  check((await page.locator('.alert span').innerText()).startsWith('Auf dem Server'), 'Ein erneuter Versuch kann wieder scheitern: die neue Meldung ersetzt die alte');
}

// =================================================================================================
//  AB 03: Serie anlegen
// =================================================================================================
async function checksAb03() {
  console.log('\nAB 03: Serie anlegen');
  const field = () => page.locator('#show-title');
  const submit = () => page.getByRole('button', { name: 'Anlegen' });
  const formAlert = () => page.locator('app-show-form .alert');
  const clientError = () => page.locator('app-show-form .text-danger');

  await open();
  await page.waitForSelector('tbody tr');
  check(await field().isVisible(), 'Das Formular „Serie hinzufügen“ ist da');
  check(await submit().isDisabled(), 'A_4: Ohne Titel ist „Anlegen“ gesperrt');

  // A_4: leerer Titel
  await field().focus();
  await field().blur();
  check((await clientError().first().innerText()) === 'Der Titel darf nicht leer sein.', 'A_4: Ein leerer Titel meldet „Der Titel darf nicht leer sein.“');

  // A_5: Duplikat, ohne auf Schreibweise zu achten
  await field().fill('  vIkInGs ');
  check((await clientError().first().innerText()) === 'Eine Serie mit diesem Titel gibt es schon.', 'A_5: Ein vorhandener Titel meldet „Eine Serie mit diesem Titel gibt es schon.“ (auch anders geschrieben)');
  check(await submit().isDisabled(), 'A_5: Bei einem vorhandenen Titel ist „Anlegen“ gesperrt');

  // A_1, A_2, A_3: anlegen, mit langsamem Server (Sperre während des Speicherns)
  await page.route(API_PATTERN, async (route) => {
    if (route.request().method() === 'POST') await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
  await field().fill('Breaking Bad');
  check(!(await submit().isDisabled()), 'A_1: Mit neuem Titel ist „Anlegen“ frei');
  await submit().click();
  await page.waitForTimeout(250);
  check(await submit().isDisabled(), 'Während des Speicherns ist „Anlegen“ gesperrt');
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 5);
  check((await ids()) === '1,2,3,4,5', `A_2: Die neue Serie steht mit der Nummer 5 in der Liste (${await ids()})`);
  check((await titles()).endsWith('|Breaking Bad'), 'A_2: Der Titel „Breaking Bad“ steht in der Liste');
  check((await page.locator('app-show-form .text-success').innerText()) === 'Angelegt: „Breaking Bad“ hat die Nummer 5.', 'A_3: Das Formular nennt die Nummer: „Angelegt: „Breaking Bad“ hat die Nummer 5.“');
  check((await field().inputValue()) === '', 'Nach dem Anlegen ist das Feld wieder leer');
  check((await clientError().count()) === 0, 'Nach dem Anlegen steht keine Fehlermeldung am Feld');
  await field().fill('x');
  check((await page.locator('app-show-form .text-success').count()) === 0, 'Sobald ich weitertippe, verschwindet die Erfolgsmeldung');
  await page.unroute(API_PATTERN);

  // A_6: Der Server lehnt ab, weil eine Kollegin schneller war (die Liste hier ist veraltet)
  await fetch('http://127.0.0.1:3000/api/shows', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Dune' }) });
  await field().fill('Dune');
  check(!(await submit().isDisabled()), 'A_6: Die Anwendung kennt „Dune“ nicht und lässt das Absenden zu');
  await submit().click();
  await formAlert().waitFor();
  check((await formAlert().innerText()) === 'Eine Serie mit diesem Titel gibt es schon.', 'A_6: Die Begründung des Servers steht am Formular');
  check((await field().inputValue()) === 'Dune', 'A_6: Der eingegebene Titel bleibt stehen');
  check((await ids()) === '1,2,3,4,5', 'A_6: Die Liste bleibt unverändert');

  // Leerzeichen allein: Der Browser lässt es zu, der Server lehnt ab
  await field().fill('   ');
  await submit().click();
  await page.waitForFunction(() => document.querySelector('app-show-form .alert')?.textContent?.includes('Titel darf nicht leer'));
  check(true, 'Nur Leerzeichen: Der Server begründet die Ablehnung („Der Titel darf nicht leer sein.“)');

  // A_7: Serverfehler und Server nicht erreichbar
  await field().fill('Fehler');
  await submit().click();
  await page.waitForFunction(() => document.querySelector('app-show-form .alert')?.textContent?.startsWith('Auf dem Server'));
  check((await field().inputValue()) === 'Fehler', 'A_7: Bei einem Serverfehler bleibt der Titel stehen');
  await page.route(API_PATTERN, (route) => (route.request().method() === 'POST' ? route.abort('connectionrefused') : route.continue()));
  await field().fill('Severance');
  await submit().click();
  await page.waitForFunction(() => document.querySelector('app-show-form .alert')?.textContent?.startsWith('Der Server ist nicht erreichbar'));
  check((await field().inputValue()) === 'Severance', 'A_7: Ohne Server steht „Der Server ist nicht erreichbar. Läuft er?“ und der Titel bleibt stehen');
  await page.unroute(API_PATTERN);
  await submit().click();
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 6);
  check((await ids()) === '1,2,3,4,5,7', `Der erneute Versuch klappt: „Severance“ kommt mit der Nummer 7 dazu, die 6 hat die Kollegin mit „Dune“ (${await ids()})`);
  check((await page.locator('app-show-form .alert').count()) === 0, 'Nach dem Erfolg ist die Meldung weg');
}

// =================================================================================================
//  AB 04: Ändern und löschen
// =================================================================================================
async function checksAb04() {
  console.log('\nAB 04: Ändern und löschen');
  const ITEM_PATTERN = '**/api/shows/*';
  const row = (id) => page.locator('tbody tr').filter({ has: page.locator('td:first-child', { hasText: new RegExp(`^${id}$`) }) });
  const editButton = (id) => row(id).getByRole('button', { name: 'Ändern', exact: true });
  const deleteButton = (id) => row(id).getByRole('button', { name: 'Löschen', exact: true });
  const field = (id) => row(id).locator('input');
  const saveButton = (id) => row(id).getByRole('button', { name: 'Speichern', exact: true });
  const cancelButton = (id) => row(id).getByRole('button', { name: 'Abbruch', exact: true });
  const yes = (id) => row(id).getByRole('button', { name: 'Ja, löschen', exact: true });
  const no = (id) => row(id).getByRole('button', { name: 'Nein', exact: true });
  const rowError = (id) => row(id).locator('.text-danger.small');
  const banner = () => page.locator('.col-md-7 > .alert');
  const slowItem = async (method, ms) => {
    await page.route(ITEM_PATTERN, async (route) => {
      if (route.request().method() === method) await new Promise((resolve) => setTimeout(resolve, ms));
      await route.continue();
    });
  };
  const failItem = (method, how) =>
    page.route(ITEM_PATTERN, (route) => (route.request().method() === method ? how(route) : route.continue()));
  const tick = () => page.waitForTimeout(150);
  const serverCall = (method, path, body) =>
    fetch(`http://127.0.0.1:3000/api/shows${path}`, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });

  await open();
  await page.waitForSelector('tbody tr');
  check((await page.getByRole('button', { name: 'Ändern', exact: true }).count()) === 4, 'In jeder Zeile gibt es einen Knopf „Ändern“');
  check((await page.getByRole('button', { name: 'Löschen', exact: true }).count()) === 4, 'In jeder Zeile gibt es einen Knopf „Löschen“');
  check((await page.locator('tbody tr .bi-pencil').count()) === 4 && (await page.locator('tbody tr .bi-trash').count()) === 4, 'Die Knöpfe tragen ein Symbol (Bootstrap Icons)');
  check((await ids()) === '1,2,3,4' && (await banner().count()) === 0, 'Ausgangslage: vier Serien, keine Meldung');

  // --- Ändern: A_1, A_3, A_4, A_5
  await editButton(2).click();
  check((await field(2).inputValue()) === 'Friends', 'A_1: Nach „Ändern“ steht der alte Titel im Feld');
  check((await row(1).getByRole('button', { name: 'Ändern', exact: true }).count()) === 1, 'A_1: Die anderen Zeilen bleiben, wie sie sind');
  check((await saveButton(2).isEnabled()) && (await cancelButton(2).isVisible()), 'A_1: „Speichern“ und „Abbruch“ stehen in der Zeile');
  await field(2).fill('Etwas anderes');
  await cancelButton(2).click();
  await tick();
  check((await titles()) === 'Vikings|Friends|Downton Abbey|The Witcher' && (await page.locator('tbody input').count()) === 0, 'A_3: Nach „Abbruch“ steht wieder der alte Titel da');
  await editButton(2).click();
  check((await field(2).inputValue()) === 'Friends', 'A_3: Beim erneuten Ändern steht wieder der Titel der Serie im Feld, nicht der abgebrochene Text');
  await field(2).fill('');
  check((await rowError(2).first().innerText()) === 'Der Titel darf nicht leer sein.', 'A_4: Ein leerer Titel meldet „Der Titel darf nicht leer sein.“');
  check(await saveButton(2).isDisabled(), 'A_4: Bei einem leeren Titel ist „Speichern“ gesperrt');
  await field(2).fill(' vikings');
  check((await rowError(2).first().innerText()) === 'Eine andere Serie hat diesen Titel schon.', 'A_5: Der Titel einer anderen Serie meldet „Eine andere Serie hat diesen Titel schon.“');
  check(await saveButton(2).isDisabled(), 'A_5: Bei einem vorhandenen Titel ist „Speichern“ gesperrt');
  await field(2).fill('FRIENDS ');
  check((await rowError(2).count()) === 0 && (await saveButton(2).isEnabled()), 'A_5: Der eigene Titel in anderer Schreibweise ist erlaubt');

  // --- Speichern (A_2) mit langsamem Server
  await slowItem('PUT', 700);
  await field(2).fill('Friends US');
  await saveButton(2).click();
  await page.waitForTimeout(250);
  check(await row(1).getByRole('button', { name: 'Ändern', exact: true }).isDisabled(), 'Während des Speicherns sind die anderen Knöpfe gesperrt');
  await page.waitForFunction(() => document.querySelectorAll('tbody input').length === 0);
  check((await titles()) === 'Vikings|Friends US|Downton Abbey|The Witcher', `A_2: Der neue Titel steht in der Liste (${await titles()})`);
  check((await ids()) === '1,2,3,4', 'A_2: Die Nummer bleibt');
  check((await page.getByRole('button', { name: 'Ändern', exact: true }).first().isEnabled()), 'Nach dem Speichern sind die Knöpfe wieder frei');
  await page.unroute(ITEM_PATTERN);
  const afterReload = await (await fetch('http://127.0.0.1:3000/api/shows')).json();
  check(afterReload.find((show) => show.id === 2)?.title === 'Friends US', 'A_2: Der Server hat den neuen Titel wirklich gespeichert');

  // Escape bricht ab, Enter speichert
  await editButton(3).click();
  await field(3).fill('x');
  await field(3).press('Escape');
  await tick();
  check((await titles()).includes('Downton Abbey') && (await page.locator('tbody input').count()) === 0, 'Mit Escape bricht man das Ändern ab');
  await editButton(4).click();
  await field(4).fill('The Witcher 2');
  await field(4).press('Enter');
  await page.waitForFunction(() => document.querySelectorAll('tbody input').length === 0);
  check((await titles()).endsWith('|The Witcher 2'), 'Mit der Eingabetaste speichert man');

  // --- A_8 beim Ändern: der Server lehnt ab, sagt etwas Falsches oder ist weg
  await serverCall('DELETE', '/3'); // eine Kollegin hat „Downton Abbey“ gelöscht, diese Liste ist veraltet
  await editButton(3).click();
  await field(3).fill('Downton');
  await saveButton(3).click();
  await banner().waitFor();
  check((await banner().innerText()) === 'Diese Serie gibt es nicht.', 'A_8: Gibt es die Serie nicht mehr, steht die Begründung des Servers da („Diese Serie gibt es nicht.“)');
  check((await field(3).inputValue()) === 'Downton' && (await ids()) === '1,2,3,4', 'A_8: Das Feld bleibt offen mit dem Text, die Liste bleibt unverändert');
  await cancelButton(3).click();
  await serverCall('POST', '', { title: 'Dune' }); // Nummer 5, die Liste in diesem Browser kennt sie nicht
  await editButton(1).click();
  await field(1).fill('Dune');
  await saveButton(1).click();
  await page.waitForFunction(() => document.querySelector('.col-md-7 > .alert')?.textContent?.includes('Eine Serie mit diesem Titel'));
  check((await field(1).inputValue()) === 'Dune', 'A_8: Lehnt der Server als doppelt ab, steht die Begründung da und der Titel bleibt im Feld');
  await field(1).fill('Fehler');
  await saveButton(1).click();
  await page.waitForFunction(() => document.querySelector('.col-md-7 > .alert')?.textContent?.startsWith('Auf dem Server'));
  check(true, 'A_8: Bei einem Serverfehler steht „Auf dem Server ist etwas schiefgegangen …“');
  await failItem('PUT', (route) => route.abort('connectionrefused'));
  await field(1).fill('Wikinger');
  await saveButton(1).click();
  await page.waitForFunction(() => document.querySelector('.col-md-7 > .alert')?.textContent?.startsWith('Der Server ist nicht erreichbar'));
  check(true, 'A_8: Ohne Server steht „Der Server ist nicht erreichbar. Läuft er?“');
  await page.unroute(ITEM_PATTERN);
  await saveButton(1).click();
  await page.waitForFunction(() => document.querySelectorAll('tbody input').length === 0);
  check((await banner().count()) === 0, 'Ein neuer Versuch, der klappt, lässt die Meldung verschwinden');
  check((await titles()) === 'Wikinger|Friends US|Downton Abbey|The Witcher 2', `Der Titel „Wikinger“ steht jetzt da (${await titles()})`);

  // --- Löschen: A_6, A_7
  await deleteButton(4).click();
  await tick();
  check((await row(4).innerText()).includes('Serie „The Witcher 2“ wirklich löschen?'), 'A_6: Vor dem Löschen fragt die Zeile „Serie „The Witcher 2“ wirklich löschen?“');
  check((await yes(4).isVisible()) && (await no(4).isVisible()), 'A_6: „Ja, löschen“ und „Nein“ stehen in der Zeile');
  await no(4).click();
  await tick();
  check((await titles()).endsWith('|The Witcher 2') && (await ids()) === '1,2,3,4', 'A_7: Nach „Nein“ bleibt die Serie');
  await deleteButton(4).click();
  await deleteButton(2).click();
  await tick();
  check((await yes(4).count()) === 0 && (await yes(2).count()) === 1, 'Es fragt immer nur eine Zeile: Die frühere Frage ist zu');
  await editButton(1).click();
  await tick();
  check((await yes(2).count()) === 0 && (await field(1).count()) === 1, 'Wer „Ändern“ wählt, schließt die offene Frage');
  await cancelButton(1).click();

  await slowItem('DELETE', 700);
  await deleteButton(2).click();
  await yes(2).click();
  await page.waitForTimeout(250);
  check(await deleteButton(1).isDisabled(), 'Während des Löschens sind die anderen Knöpfe gesperrt');
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 3);
  check((await ids()) === '1,3,4', `A_6: Die Serie ist aus der Liste verschwunden (${await ids()})`);
  await page.unroute(ITEM_PATTERN);
  const onServer = await (await fetch('http://127.0.0.1:3000/api/shows')).json();
  check(!onServer.some((show) => show.id === 2), 'A_6: Der Server hat die Serie wirklich gelöscht');

  // --- A_8 beim Löschen
  await deleteButton(3).click(); // „Downton Abbey“ gibt es auf dem Server nicht mehr
  await yes(3).click();
  await banner().waitFor();
  check((await banner().innerText()) === 'Diese Serie gibt es nicht.' && (await ids()) === '1,3,4', 'A_8: Gibt es die Serie nicht mehr, steht die Begründung da, die Liste bleibt');
  await no(3).click();
  await failItem('DELETE', (route) => route.abort('connectionrefused'));
  await deleteButton(1).click();
  await yes(1).click();
  await page.waitForFunction(() => document.querySelector('.col-md-7 > .alert')?.textContent?.startsWith('Der Server ist nicht erreichbar'));
  check((await ids()) === '1,3,4' && (await yes(1).count()) === 1, 'A_8: Ohne Server steht die Meldung, die Serie bleibt, die Frage bleibt offen');
  await page.unroute(ITEM_PATTERN);
  await yes(1).click();
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 2);
  check((await ids()) === '3,4' && (await banner().count()) === 0, 'Ein neuer Versuch, der klappt, löscht die Serie und die Meldung verschwindet');
}

// =================================================================================================
//  AB 05: Details von TVmaze
// =================================================================================================
async function checksAb05() {
  console.log('\nAB 05: Details von TVmaze');
  const detail = page.locator('app-show-detail');
  const tick = () => page.waitForTimeout(150);
  const pick = (title) => page.getByRole('button', { name: title, exact: true });
  const row = (id) => page.locator('tbody tr').filter({ has: page.locator('td:first-child', { hasText: new RegExp(`^${id}$`) }) });
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

  // TVmaze wird im Test nachgestellt: gleiche Antworten, jederzeit, ohne Anfragebegrenzung.
  const cors = { 'access-control-allow-origin': '*' };
  const known = {
    vikings: { name: 'Vikings', premiered: '2013-03-03', image: { medium: 'https://static.tvmaze.com/v.jpg', original: 'https://static.tvmaze.com/v.jpg' }, summary: '<p><b>Vikings</b> erzählt von Ragnar.</p>' },
    friends: { name: 'Friends', premiered: '1994-09-22', image: null, summary: '<p>Sechs Freunde.</p><img src="x" onerror="window.__xss=1"><script>window.__xss=2</script>' },
    'downton abbey': { name: 'Downton Abbey', premiered: '2010-09-26', image: { medium: 'https://static.tvmaze.com/d.jpg', original: 'https://static.tvmaze.com/d.jpg' }, summary: null },
    'the witcher': { name: 'The Witcher', premiered: '2019-12-20', image: { medium: 'https://static.tvmaze.com/w.jpg', original: 'https://static.tvmaze.com/w.jpg' }, summary: '<p>Geralt.</p>' },
  };
  const tvmaze = { delay: {}, mode: 'ok', urls: [] };
  await page.route('https://static.tvmaze.com/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG, headers: cors }));
  await page.route('https://api.tvmaze.com/**', async (route) => {
    const url = new URL(route.request().url());
    const q = url.searchParams.get('q') ?? '';
    tvmaze.urls.push(route.request().url());
    await new Promise((resolve) => setTimeout(resolve, tvmaze.delay[q.toLowerCase()] ?? 0));
    if (tvmaze.mode === 'offline') return route.abort('connectionrefused');
    if (tvmaze.mode === 'busy') return route.fulfill({ status: 429, contentType: 'application/json', body: '{}', headers: cors });
    if (tvmaze.mode === 'broken') return route.fulfill({ status: 503, contentType: 'application/json', body: '{}', headers: cors });
    const found = known[q.trim().toLowerCase()];
    if (!found) return route.fulfill({ status: 404, contentType: 'application/json', body: '{"name":"Not Found","status":404}', headers: cors });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(found), headers: cors });
  });

  await open();
  await page.waitForSelector('tbody tr');
  check((await detail.count()) === 0, 'Ohne Auswahl gibt es noch keine Details');
  check((await page.locator('.col-md-5').innerText()).includes('Wähle eine Serie aus der Liste'), 'Ohne Auswahl steht ein Hinweis „Wähle eine Serie aus der Liste …“ da');
  check((await tvmaze.urls.length) === 0, 'Ohne Auswahl fragt die Anwendung TVmaze nichts');

  // --- A_1 bis A_3: auswählen, laden, anzeigen
  tvmaze.delay.vikings = 700;
  await pick('Vikings').click();
  await page.waitForTimeout(250);
  check(await detail.locator('.spinner-border').isVisible(), 'A_3: Während die Details laden, dreht sich der Spinner');
  check((await detail.locator('h2').innerText()) === 'Vikings', 'A_1: Die Überschrift nennt die ausgewählte Serie');
  check((await row(1).getAttribute('class'))?.includes('table-active') === true && (await pick('Vikings').getAttribute('class'))?.includes('fw-bold') === true, 'A_1: Die ausgewählte Zeile ist hervorgehoben');
  await detail.locator('img').waitFor();
  check(!(await detail.locator('.spinner-border').isVisible()), 'A_3: Nach dem Laden ist der Spinner weg');
  check((await detail.innerText()).includes('Gefunden bei TVmaze: Vikings (2013)'), 'A_2: „Gefunden bei TVmaze: Vikings (2013)“ steht da');
  await page.waitForFunction(() => document.querySelector('app-show-detail img')?.naturalWidth > 0);
  check(await detail.locator('img').isVisible(), 'A_2: Das Bild ist da');
  check((await detail.locator('img').getAttribute('alt')) === 'Plakat von Vikings', 'Das Bild hat einen Alternativtext');
  check((await detail.locator('b').innerText()) === 'Vikings' && (await detail.innerText()).includes('erzählt von Ragnar.'), 'A_2: Die Beschreibung ist da, fett gedruckt wie bei TVmaze');
  check(!(await detail.innerText()).includes('<p>'), 'A_2: Die Beschreibung zeigt keine sichtbaren Tags (<p>)');
  check(tvmaze.urls.some((url) => new URL(url).searchParams.get('q') === 'Vikings'), 'Die Anfrage an TVmaze enthält den Titel („q=Vikings“)');

  // --- A_5: kein Bild, und die Beschreibung ist sicher
  tvmaze.delay.vikings = 0;
  await pick('Friends').click();
  await detail.getByText('Zu dieser Serie gibt es kein Bild.').waitFor();
  check((await detail.locator('img.img-fluid').count()) === 0, 'A_5: Ohne Bild steht der Hinweis „Zu dieser Serie gibt es kein Bild.“');
  check((await detail.innerText()).includes('Sechs Freunde.'), 'A_5: Die Beschreibung steht trotzdem da');
  check((await page.evaluate(() => window.__xss)) === undefined, 'Fremder Code in der Beschreibung (onerror, script) läuft nicht');
  check((await detail.locator('script, [onerror]').count()) === 0, 'Angular hat gefährliche Teile aus der Beschreibung entfernt');
  await pick('Downton Abbey').click();
  await detail.getByText('Zu dieser Serie gibt es keine Beschreibung.').waitFor();
  check(await detail.locator('img').isVisible(), 'A_5: Ohne Beschreibung stehen Bild und der Hinweis „Zu dieser Serie gibt es keine Beschreibung.“');

  // --- A_6: eine andere Serie wählen, die letzte Wahl gewinnt
  tvmaze.delay.vikings = 900;
  tvmaze.delay.friends = 50;
  await pick('Vikings').click();
  await pick('Friends').click();
  await page.waitForTimeout(1300);
  check((await detail.locator('h2').innerText()) === 'Friends' && (await detail.innerText()).includes('Sechs Freunde.') && !(await detail.innerText()).includes('Ragnar'), 'A_6: Wählt Lena schnell eine andere Serie, zählt die letzte Wahl, die späte Antwort der ersten ändert nichts');
  tvmaze.delay.vikings = 0;
  tvmaze.delay.friends = 0;

  // --- A_4: keine Details bei TVmaze (Tippfehler im Titel), und die Korrektur
  const rename = async (id, title) => {
    await row(id).getByRole('button', { name: 'Ändern', exact: true }).click();
    await row(id).locator('input').fill(title);
    await row(id).locator('input').press('Enter');
    await page.waitForFunction(() => document.querySelectorAll('tbody input').length === 0);
  };
  await pick('The Witcher').click();
  await detail.getByText('Geralt.').waitFor();
  await rename(4, 'The Witcherr');
  await detail.getByText('Vielleicht ist der Titel falsch geschrieben.').waitFor();
  check((await detail.innerText()).includes('Zu „The Witcherr“ gibt es keine Details. Vielleicht ist der Titel falsch geschrieben.'), 'A_4: Zu einem unbekannten Titel steht „Zu „The Witcherr“ gibt es keine Details. Vielleicht ist der Titel falsch geschrieben.“');
  check((await detail.locator('.spinner-border, img').count()) === 0 && (await detail.getByRole('button', { name: 'Erneut versuchen' }).count()) === 0, 'A_4: Das ist ein Hinweis, kein Fehler: kein Bild, kein Spinner, kein „Erneut versuchen“');
  check((await row(4).getAttribute('class'))?.includes('table-active') === true, 'A_7: Die Auswahl bleibt nach dem Ändern erhalten (gleiche Nummer)');
  await rename(4, 'The Witcher');
  await detail.getByText('Geralt.').waitFor();
  check((await detail.innerText()).includes('Gefunden bei TVmaze: The Witcher (2019)'), 'A_7: Nach der Korrektur des Titels erscheinen die Details von selbst');

  // Sonderzeichen im Titel
  tvmaze.urls.length = 0;
  await rename(4, 'Tom & Jerry');
  await detail.getByText('Vielleicht ist der Titel falsch geschrieben.').waitFor();
  check(tvmaze.urls.some((url) => new URL(url).searchParams.get('q') === 'Tom & Jerry'), 'Ein Titel mit „&“ kommt bei TVmaze unverfälscht an (Parameter statt Textverkettung)');
  await rename(4, 'The Witcher');
  await detail.getByText('Geralt.').waitFor();

  // --- A_9: TVmaze nicht erreichbar, zu viele Anfragen, Fehler bei TVmaze, erneut versuchen
  tvmaze.mode = 'offline';
  await pick('Vikings').click();
  await detail.getByRole('button', { name: 'Erneut versuchen' }).waitFor();
  check((await detail.locator('.alert p').innerText()) === 'TVmaze ist nicht erreichbar. Prüfe deine Internetverbindung.', 'A_9: Ohne Verbindung steht „TVmaze ist nicht erreichbar. Prüfe deine Internetverbindung.“');
  check((await detail.locator('img').count()) === 0 && !(await detail.locator('.spinner-border').isVisible()), 'A_9: Bei einem Fehler: kein Bild, kein Spinner');
  tvmaze.mode = 'busy';
  await detail.getByRole('button', { name: 'Erneut versuchen' }).click();
  await detail.getByText('zu viele Anfragen').waitFor();
  check((await detail.locator('.alert p').innerText()).startsWith('TVmaze bekommt gerade zu viele Anfragen'), 'A_9: Bei Status 429 steht „TVmaze bekommt gerade zu viele Anfragen …“');
  tvmaze.mode = 'broken';
  await detail.getByRole('button', { name: 'Erneut versuchen' }).click();
  await detail.getByText('Bei TVmaze ist etwas schiefgegangen.').waitFor();
  check(true, 'A_9: Bei einem Serverfehler von TVmaze steht „Bei TVmaze ist etwas schiefgegangen …“');
  tvmaze.mode = 'ok';
  tvmaze.delay.vikings = 600;
  await detail.getByRole('button', { name: 'Erneut versuchen' }).click();
  await page.waitForTimeout(200);
  check(await detail.locator('.spinner-border').isVisible() && (await detail.locator('.alert').count()) === 0, 'A_10: Beim erneuten Versuch dreht sich der Spinner und die Meldung ist weg');
  await detail.locator('img').waitFor();
  check((await detail.innerText()).includes('Gefunden bei TVmaze: Vikings (2013)'), 'A_10: „Erneut versuchen“ lädt die Details (jetzt klappt es)');
  tvmaze.delay.vikings = 0;

  // --- Löschen der gewählten Serie räumt die Details weg
  await pick('Vikings').click();
  await detail.locator('img').waitFor();
  await row(1).getByRole('button', { name: 'Löschen', exact: true }).click();
  await row(1).getByRole('button', { name: 'Ja, löschen', exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 3);
  await tick();
  check((await detail.count()) === 0 && (await page.locator('.col-md-5').innerText()).includes('Wähle eine Serie aus der Liste'), 'A_8: Wird die gewählte Serie gelöscht, verschwinden ihre Details');
}

const stages = { ab01: checksAb01, ab02: checksAb02, ab03: checksAb03, ab04: checksAb04, ab05: checksAb05 };
if (!stages[stage]) throw new Error(`Unbekannter Stand: ${stage}`);
await stages[stage]();

if (stage !== 'ab01') {
  const unexpected = problems.filter((entry) => !/Failed to load resource|ERR_CONNECTION|503|HttpErrorResponse|net::/i.test(entry));
  check(unexpected.length === 0, `Keine unerwarteten Fehler im Browser (${unexpected.join(' | ') || 'sauber'})`);
}

await browser.close();
stopAll();
console.log(failures === 0 ? '\nAlle Abläufe in Ordnung.' : `\n${failures} Abweichung(en).`);
process.exit(failures === 0 ? 0 : 1);
