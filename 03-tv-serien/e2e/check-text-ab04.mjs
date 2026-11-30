// Läuft über build-solution.mjs --stage=ab04 (und check-text.mjs ab04).
// Prüft, ob die im Arbeitsblatt von Hand geschriebenen, vollständigen Dateien genau den Dateien der getesteten Stufen
// ab04-zwischen (Ende von Aufgabe 3) und ab04 (Ende von AB 04) entsprechen, und ob die hervorgehobenen Zeilen (Aufträge
// „Ergänze“) genau die Zeilen sind, die sich gegenüber dem vorigen Stand ändern. Mit --print werden die erwarteten
// Hervorhebungen ausgegeben.
import { blocksOf, checkBlocks, finish, readMdx, stageFile } from './check-lib.mjs';

const now = (path) => stageFile('ab04', path);
const middle = (path) => stageFile('ab04-zwischen', path);
const before = (path) => stageFile('ab03', path);
const blocks = blocksOf(readMdx('04-aendern-und-loeschen.mdx'));

const list = 'app/components/show-list/show-list';

checkBlocks(blocks, [
  // [Titel, Nummer des Blocks, erwarteter Text, vorheriger Stand (null = keine Hervorhebung), Beschreibung]
  ['src/app/models/update-show-dto.ts', 0, now('app/models/update-show-dto.ts'), null, 'update-show-dto.ts (Aufgabe 1)'],
  ['src/app/services/show-api.service.ts', 0, now('app/services/show-api.service.ts'), before('app/services/show-api.service.ts'), 'show-api.service.ts (Aufgabe 1, Ergänze)'],
  ['src/app/services/show.service.ts', 0, now('app/services/show.service.ts'), before('app/services/show.service.ts'), 'show.service.ts (Aufgabe 2, Ergänze)'],
  ['src/app/components/show-list/show-list.ts', 0, middle(`${list}.ts`), before(`${list}.ts`), 'show-list.ts (Aufgabe 3, Ergänze)'],
  ['src/app/components/show-list/show-list.html', 0, middle(`${list}.html`), before(`${list}.html`), 'show-list.html (Aufgabe 3, Ergänze)'],
  ['src/app/components/show-list/show-list.ts', 1, now(`${list}.ts`), middle(`${list}.ts`), 'show-list.ts (Aufgabe 4, Ergänze)'],
  ['src/app/components/show-list/show-list.html', 1, now(`${list}.html`), middle(`${list}.html`), 'show-list.html (Aufgabe 4, Ergänze)'],
  [
    'src/app/components/main-view/main-view.html',
    0,
    now('app/components/main-view/main-view.html'),
    before('app/components/main-view/main-view.html'),
    'main-view.html (Aufgabe 5, Ergänze)',
  ],
], '04-aendern-und-loeschen.mdx');

finish('Alle vollständigen Dateien im Arbeitsblatt stimmen mit den geprüften Zuständen von AB 04 überein.');
