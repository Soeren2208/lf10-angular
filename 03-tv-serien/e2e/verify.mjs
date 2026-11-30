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

const stages = { ab01: checksAb01, ab02: checksAb02 };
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
