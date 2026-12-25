/**
 * Erzeugt die Musterlösungen für die Arbeitsblätter.
 *
 * Der Quelltext wird NICHT von Hand in die Arbeitsblätter kopiert, sondern
 * direkt aus den getesteten Projekten gelesen. Damit kann die Lösung gar nicht
 * mehr vom lauffähigen Projekt abweichen:
 *
 *     node scripts/generate-solutions.mjs
 *
 * Eintrag in `files`:
 *   - ein Dateipfad (ganze Datei)
 *   - `{path, symbol}`  nur die Methode `symbol` aus dieser Datei, mit ihrem Kommentar darüber
 *   - `{path, open, without}`  ganze Datei auf dem Stand eines früheren Arbeitsblatts: Die Methoden in `open` ({Name: Nummer})
 *                       stehen wieder als `TODO` da, die Methoden und Felder in `without` fehlen ganz
 *   - `{path, as}`      ganze Datei, im Arbeitsblatt unter dem Pfad `as` gezeigt
 *   - `{dir}`           alle Dateien unter diesem Ordner (für CodeFile: Dateien zum Abtippen oder Kopieren)
 *
 * Das Ergebnis liegt in src/data/ (nicht im Repository, wird beim Bauen erzeugt).
 */

import {readFileSync, readdirSync, statSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..');
const workshop = '01-typescript-werkstatt/solution';
const stageAb01 = '02-angular-einstieg/stages/ab01';
const stageAb02 = '02-angular-einstieg/stages/ab02';
const stageAb03 = '02-angular-einstieg/stages/ab03';

/** Was für welches Arbeitsblatt zusammengestellt wird. */
const worksheets = [
  // Tutorial 01 (TypeScript-Werkstatt)
  {target: 'src/data/solution-ab01.json', project: workshop, files: [{path: 'src/ticket.ts', open: {withStatus: 'C1'}}]},
  {target: 'src/data/solution-ab01-a4.json', project: workshop, files: [{path: 'src/ticket.ts', symbol: 'isUrgent'}]},
  {target: 'src/data/solution-ab01-a5.json', project: workshop, files: [{path: 'src/ticket.ts', symbol: 'assigneeName'}]},
  {target: 'src/data/solution-ab02.json', project: workshop, files: [
    {path: 'src/ticket.service.ts', open: {add: 'C2', setStatus: 'C2'}},
  ]},
  {target: 'src/data/solution-ab03.json', project: workshop, files: ['src/ticket.ts', 'src/ticket.service.ts']},

  // Tutorial 02 (Ticket-Board)
  // Fallback für die, die die Werkstatt nicht fertig haben: Dateien, die sie ins neue Projekt kopieren.
  {
    target: 'src/data/t2-workshop-modell.json',
    project: workshop,
    files: [
      {path: 'src/ticket.ts', as: 'src/app/ticket.ts'},
      {path: 'src/sample-data.ts', as: 'src/app/sample-data.ts'},
    ],
  },
  // Alle Quelltexte, die die Schüler in AB 01 schreiben oder kopieren (für CodeFile).
  {target: 'src/data/t2-stage-ab01.json', project: stageAb01, files: [{dir: 'src'}]},
  // Die fertige Karte als ausklappbare Musterlösung.
  {
    target: 'src/data/t2-ab01-karte.json',
    project: stageAb01,
    files: ['src/app/ticket-card/ticket-card.ts', 'src/app/ticket-card/ticket-card.html'],
  },
  // AB 02: alle Quelltexte des Stands.
  {target: 'src/data/t2-stage-ab02.json', project: stageAb02, files: [{dir: 'src'}]},
  // AB 03: alle Quelltexte des Stands.
  {target: 'src/data/t2-stage-ab03.json', project: stageAb03, files: [{dir: 'src'}]},
  // AB 04: der Endstand (alle Quelltexte).
  {target: 'src/data/t2-stage-ab04.json', project: '02-angular-einstieg/overlay', files: [{dir: 'src'}]},
  // AB 04, Zusatzaufgabe „Ticketnummer eingeben“: die drei Board-Dateien mit dem Feld.
  {target: 'src/data/t2-zusatz-ab04.json', project: '02-angular-einstieg/extras/ab04-zusatz', files: [{dir: 'src'}]},
  // Fallback: der Service der Werkstatt, wie er vor AB 02 ist.
  {
    target: 'src/data/t2-workshop-service.json',
    project: workshop,
    files: [{path: 'src/ticket.service.ts', as: 'src/app/ticket.service.ts'}],
  },
];

const languages = {'.ts': 'typescript', '.json': 'json', '.md': 'markdown', '.css': 'css', '.html': 'html'};

/** Zeilenbereich [start, head, end] einer Methode oder eines Felds in einer Klasse, `start` mit dem Kommentar darüber. */
function findMember(lines, name, path) {
  const head = lines.findIndex((line) => new RegExp(`^  (private |readonly )*${name}(\\(| =)`).test(line));
  if (head < 0) throw new Error(`${name} nicht gefunden in ${path}`);
  let start = head;
  while (start > 0 && /^  (\/\*\*| \*|\/\/)/.test(lines[start - 1])) start--;
  let end = head;
  if (!lines[head].endsWith(';')) while (end < lines.length && lines[end] !== '  }') end++;
  if (end >= lines.length) throw new Error(`Ende von ${name} nicht gefunden in ${path}`);
  return [start, head, end];
}

/** Nur eine Methode, mit ihrem Kommentar und ohne die Einrückung der Klasse. */
function extractMethod(source, name, path) {
  const lines = source.split('\n');
  const [start, , end] = findMember(lines, name, path);
  return lines.slice(start, end + 1).map((line) => line.replace(/^  /, '')).join('\n');
}

/** Der Stand eines früheren Arbeitsblatts: spätere Methoden wieder als TODO, anderes ganz weg. */
function earlierState(source, {open = {}, without = []}, path) {
  const lines = source.split('\n');
  for (const [name, number] of Object.entries(open)) {
    const [, head, end] = findMember(lines, name, path);
    lines.splice(head + 1, end - head - 1, `    throw new Error('TODO ${number}: ${name}');`);
  }
  for (const name of without) {
    const [start, , end] = findMember(lines, name, path);
    lines.splice(start, end - start + 1);
    if (lines[start] === '') lines.splice(start, 1);
    else if (lines[start - 1] === '') lines.splice(start - 1, 1);
  }
  return lines.join('\n');
}

/** Alle Dateien unter `dir` (relativ zum Projekt), sortiert, mit Pfaden relativ zum Projekt. */
function listFiles(projectDir, dir) {
  const result = [];
  for (const entry of readdirSync(join(projectDir, dir)).sort()) {
    const relative = `${dir}/${entry}`;
    if (statSync(join(projectDir, relative)).isDirectory()) result.push(...listFiles(projectDir, relative));
    else result.push(relative);
  }
  return result;
}

for (const worksheet of worksheets) {
  const projectDir = resolve(repoRoot, worksheet.project);
  const expanded = worksheet.files.flatMap((entry) => (typeof entry === 'object' && entry.dir ? listFiles(projectDir, entry.dir) : [entry]));
  // Die Struktur {dateien: [{pfad, sprache, inhalt}]} erwarten die Komponenten Solution und CodeFile.
  const dateien = expanded.map((entry) => {
    const path = typeof entry === 'string' ? entry : entry.path;
    const shown = typeof entry === 'object' && entry.as ? entry.as : path;
    const extension = path.slice(path.lastIndexOf('.'));
    let source = readFileSync(join(projectDir, path), 'utf8').replace(/\r\n/g, '\n').trimEnd();
    if (typeof entry === 'object') source = earlierState(source, entry, path);
    return {
      pfad: shown,
      sprache: languages[extension] ?? 'text',
      inhalt: typeof entry === 'object' && entry.symbol ? extractMethod(source, entry.symbol, path) : source,
    };
  });
  const target = resolve(here, '..', worksheet.target);
  mkdirSync(dirname(target), {recursive: true});
  writeFileSync(target, JSON.stringify({dateien}, null, 2) + '\n');
  console.log(`[solutions] ${worksheet.target}: ${dateien.length} Datei(en)`);
}
