// Läuft über build-solution.mjs --stage=ab01 (und check-text.mjs ab01).
// Prüft, ob die im Arbeitsblatt von Hand geschriebenen, vollständigen Dateien genau den Dateien der getesteten Stufe ab01
// entsprechen, und ob die hervorgehobenen Zeilen (Aufträge „Ergänze“) genau die Zeilen sind, die sich gegenüber dem
// Stand der Angular-CLI ändern. Mit --print werden die erwarteten Hervorhebungen ausgegeben.
import { blocksOf, checkBlocks, cliAppConfig, cliComponent, cliService, finish, readMdx, stageFile } from './check-lib.mjs';

const stage = (path) => stageFile('ab01', path);
const blocks = blocksOf(readMdx('01-serien-anzeigen.mdx'));

checkBlocks(blocks, [
  // [Titel, Nummer des Blocks, erwarteter Text, vorheriger Stand (null = keine Hervorhebung), Beschreibung]
  ['src/styles.css', 0, stage('styles.css'), null, 'styles.css (Aufgabe 2)'],
  ['src/app/models/show-dto.ts', 0, stage('app/models/show-dto.ts'), null, 'show-dto.ts (Aufgabe 3)'],
  ['src/app/models/show.ts', 0, stage('app/models/show.ts'), null, 'show.ts (Aufgabe 3)'],
  ['src/app/app.config.ts', 0, stage('app/app.config.ts'), cliAppConfig, 'app.config.ts (Aufgabe 4, Ergänze)'],
  ['src/app/services/show-api.service.ts', 0, stage('app/services/show-api.service.ts'), cliService('ShowApiService'), 'show-api.service.ts (Aufgabe 4, Ergänze)'],
  ['src/app/services/show.service.ts', 0, stage('app/services/show.service.ts'), cliService('ShowService'), 'show.service.ts (Aufgabe 5, Ergänze)'],
  [
    'src/app/components/show-list/show-list.ts',
    0,
    stage('app/components/show-list/show-list.ts'),
    cliComponent('ShowList', 'app-show-list', 'show-list'),
    'show-list.ts (Aufgabe 6, Ergänze)',
  ],
  ['src/app/components/show-list/show-list.html', 0, stage('app/components/show-list/show-list.html'), null, 'show-list.html (Aufgabe 6)'],
  [
    'src/app/components/main-view/main-view.ts',
    0,
    stage('app/components/main-view/main-view.ts'),
    cliComponent('MainView', 'app-main-view', 'main-view'),
    'main-view.ts (Aufgabe 7, Ergänze)',
  ],
  ['src/app/components/main-view/main-view.html', 0, stage('app/components/main-view/main-view.html'), null, 'main-view.html (Aufgabe 7)'],
  ['src/app/app.ts', 0, stage('app/app.ts'), null, 'app.ts (Aufgabe 7)'],
  ['src/app/app.html', 0, stage('app/app.html'), null, 'app.html (Aufgabe 7)'],
], '01-serien-anzeigen.mdx');

finish('Alle vollständigen Dateien im Arbeitsblatt stimmen mit den geprüften Zuständen von AB 01 überein.');
