// Läuft über build-solution.mjs --stage=ab02 (und check-text.mjs ab02).
// Prüft, ob die im Arbeitsblatt von Hand geschriebenen, vollständigen Dateien genau den Dateien der getesteten Stufe ab02
// entsprechen, und ob die hervorgehobenen Zeilen (Aufträge „Ergänze“) genau die Zeilen sind, die sich gegenüber der
// Stufe ab01 ändern. Mit --print werden die erwarteten Hervorhebungen ausgegeben.
import { blocksOf, checkBlocks, finish, readMdx, stageFile } from './check-lib.mjs';

const now = (path) => stageFile('ab02', path);
const before = (path) => stageFile('ab01', path);
const blocks = blocksOf(readMdx('02-wenn-etwas-schiefgeht.mdx'));

checkBlocks(blocks, [
  // [Titel, Nummer des Blocks, erwarteter Text, vorheriger Stand (null = keine Hervorhebung), Beschreibung]
  ['src/app/api-error.ts', 0, now('app/api-error.ts'), null, 'api-error.ts (Aufgabe 1)'],
  ['src/app/show.api.ts', 0, now('app/show.api.ts'), before('app/show.api.ts'), 'show.api.ts (Aufgabe 2, Ergänze)'],
  ['src/app/show.service.ts', 0, now('app/show.service.ts'), before('app/show.service.ts'), 'show.service.ts (Aufgabe 3, Ergänze)'],
  [
    'src/app/components/main-view/main-view.html',
    0,
    now('app/components/main-view/main-view.html'),
    before('app/components/main-view/main-view.html'),
    'main-view.html (Aufgabe 4, Ergänze)',
  ],
]);

finish('Alle vollständigen Dateien im Arbeitsblatt stimmen mit den geprüften Zuständen von AB 02 überein.');
