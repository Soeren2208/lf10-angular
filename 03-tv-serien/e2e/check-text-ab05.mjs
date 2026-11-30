// Läuft über build-solution.mjs --stage=ab05 (und check-text.mjs ab05).
// Prüft, ob die im Arbeitsblatt von Hand geschriebenen, vollständigen Dateien genau den Dateien der getesteten Stufe ab05
// entsprechen, und ob die hervorgehobenen Zeilen (Aufträge „Ergänze“) genau die Zeilen sind, die sich gegenüber der
// Stufe ab04 (oder dem Stand der Angular-CLI) ändern. Mit --print werden die erwarteten Hervorhebungen ausgegeben.
import { blocksOf, checkBlocks, cliComponent, cliService, finish, readMdx, stageFile } from './check-lib.mjs';

const now = (path) => stageFile('ab05', path);
const before = (path) => stageFile('ab04', path);
const blocks = blocksOf(readMdx('05-details-von-tvmaze.mdx'));

checkBlocks(blocks, [
  // [Titel, Nummer des Blocks, erwarteter Text, vorheriger Stand (null = keine Hervorhebung), Beschreibung]
  ['src/app/models/tvmaze-show-dto.ts', 0, now('app/models/tvmaze-show-dto.ts'), null, 'tvmaze-show-dto.ts (Aufgabe 2)'],
  ['src/app/models/show-details.ts', 0, now('app/models/show-details.ts'), null, 'show-details.ts (Aufgabe 2)'],
  ['src/app/services/tvmaze.service.ts', 0, now('app/services/tvmaze.service.ts'), cliService('TvmazeService'), 'tvmaze.service.ts (Aufgabe 3, Ergänze)'],
  [
    'src/app/components/show-detail/show-detail.ts',
    0,
    now('app/components/show-detail/show-detail.ts'),
    cliComponent('ShowDetail', 'app-show-detail', 'show-detail'),
    'show-detail.ts (Aufgabe 4, Ergänze)',
  ],
  ['src/app/components/show-detail/show-detail.html', 0, now('app/components/show-detail/show-detail.html'), null, 'show-detail.html (Aufgabe 4)'],
  [
    'src/app/components/show-list/show-list.ts',
    0,
    now('app/components/show-list/show-list.ts'),
    before('app/components/show-list/show-list.ts'),
    'show-list.ts (Aufgabe 5, Ergänze)',
  ],
  [
    'src/app/components/show-list/show-list.html',
    0,
    now('app/components/show-list/show-list.html'),
    before('app/components/show-list/show-list.html'),
    'show-list.html (Aufgabe 5, Ergänze)',
  ],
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
], '05-details-von-tvmaze.mdx');

finish('Alle vollständigen Dateien im Arbeitsblatt stimmen mit den geprüften Zuständen von AB 05 überein.');
