// Läuft über build-solution.mjs --stage=ab03 (und check-text.mjs ab03).
// Prüft, ob die im Arbeitsblatt von Hand geschriebenen, vollständigen Dateien genau den Dateien der getesteten Stufe ab03
// entsprechen, und ob die hervorgehobenen Zeilen (Aufträge „Ergänze“) genau die Zeilen sind, die sich gegenüber der
// Stufe ab02 (oder dem Stand der Angular-CLI) ändern. Mit --print werden die erwarteten Hervorhebungen ausgegeben.
import { blocksOf, checkBlocks, cliComponent, finish, readMdx, stageFile } from './check-lib.mjs';

const now = (path) => stageFile('ab03', path);
const before = (path) => stageFile('ab02', path);
const blocks = blocksOf(readMdx('03-serie-anlegen.mdx'));

checkBlocks(blocks, [
  // [Titel, Nummer des Blocks, erwarteter Text, vorheriger Stand (null = keine Hervorhebung), Beschreibung]
  ['src/app/models/show.ts', 0, now('app/models/show.ts'), before('app/models/show.ts'), 'show.ts (Aufgabe 1, Ergänze)'],
  ['src/app/models/create-show-dto.ts', 0, now('app/models/create-show-dto.ts'), null, 'create-show-dto.ts (Aufgabe 2)'],
  ['src/app/services/show-api.service.ts', 0, now('app/services/show-api.service.ts'), before('app/services/show-api.service.ts'), 'show-api.service.ts (Aufgabe 2, Ergänze)'],
  ['src/app/models/api-error.ts', 0, now('app/models/api-error.ts'), before('app/models/api-error.ts'), 'api-error.ts (Aufgabe 3, Ergänze)'],
  ['src/app/services/show.service.ts', 0, now('app/services/show.service.ts'), before('app/services/show.service.ts'), 'show.service.ts (Aufgabe 4, Ergänze)'],
  [
    'src/app/components/show-form/show-form.ts',
    0,
    now('app/components/show-form/show-form.ts'),
    cliComponent('ShowForm', 'app-show-form', 'show-form'),
    'show-form.ts (Aufgabe 5, Ergänze)',
  ],
  ['src/app/components/show-form/show-form.html', 0, now('app/components/show-form/show-form.html'), null, 'show-form.html (Aufgabe 5)'],
  [
    'src/app/components/main-view/main-view.ts',
    0,
    now('app/components/main-view/main-view.ts'),
    before('app/components/main-view/main-view.ts'),
    'main-view.ts (Aufgabe 6, Ergänze)',
  ],
  [
    'src/app/components/main-view/main-view.html',
    0,
    now('app/components/main-view/main-view.html'),
    before('app/components/main-view/main-view.html'),
    'main-view.html (Aufgabe 6, Ergänze)',
  ],
], '03-serie-anlegen.mdx');

finish('Alle vollständigen Dateien im Arbeitsblatt stimmen mit den geprüften Zuständen von AB 03 überein.');
