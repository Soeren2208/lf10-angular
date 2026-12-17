// Veröffentlicht die Präsentationen für die Schüler.
//
//   node scripts/build-praesentationen.mjs        (oder: npm run praesentationen)
//
// Quelle sind die Ordner unter praesentationen/ neben diesem Skript (mit Debrief, Outline, QA und den Notizen der Lehrkraft).
// Dieser Ordner ist NICHT im Repository (.gitignore): Das Repository ist öffentlich, und die Notizen enthalten die Lösungen.
// Das Skript läuft deshalb nur auf dem Rechner der Lehrkraft.
// Kopiert werden nur die spielbaren Dateien, in static/praesentationen/<name>/:
//   index.html, css/, js/, vendor/ (ohne .map-Dateien)
// In index.html werden die Sprechernotizen entfernt: Sie enthalten die Lösungen der Abstimmungsfragen und die Moderation der Lehrkraft,
// und mit der Taste "s" könnte sie sonst jeder in der Presenter-Ansicht lesen. Dazu entfällt das Notizen-Plugin.
//
// Nach einer Änderung an einer Präsentation neu ausführen, die Dateien committen und pushen.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..');
const courseRepo = resolve(site, '..');
const outRoot = join(site, 'static', 'praesentationen');

const praesentationen = [
  { quelle: 'angular-ueberblick-2026-12-03', name: 'angular-auf-einen-blick' },
  { quelle: 'signals-2026-12-09', name: 'signals-das-wichtigste' },
  { quelle: 'formulare-2026-12-16', name: 'formulare-mit-signal-forms' },
  { quelle: 'komponenten-planen-2026-12-16', name: 'von-der-skizze-zum-komponentenbaum' },
];

function groesse(dir) {
  let summe = 0;
  for (const eintrag of readdirSync(dir, { withFileTypes: true })) {
    const pfad = join(dir, eintrag.name);
    summe += eintrag.isDirectory() ? groesse(pfad) : statSync(pfad).size;
  }
  return summe;
}

for (const p of praesentationen) {
  const von = join(courseRepo, 'praesentationen', p.quelle);
  const nach = join(outRoot, p.name);
  if (!existsSync(join(von, 'index.html'))) {
    console.error(`Quelle fehlt: ${von}`);
    process.exit(1);
  }
  rmSync(nach, { recursive: true, force: true });
  mkdirSync(nach, { recursive: true });

  for (const ordner of ['css', 'js', 'vendor']) {
    cpSync(join(von, ordner), join(nach, ordner), { recursive: true, filter: (pfad) => !pfad.endsWith('.map') });
  }

  let html = readFileSync(join(von, 'index.html'), 'utf8');
  const vorher = html.length;
  html = html.replace(/[ \t]*<aside class="notes">[\s\S]*?<\/aside>\r?\n?/g, '');
  const ohnePlugin = html
    .replace(/[ \t]*<script src="vendor\/reveal\.js\/plugin\/notes\/notes\.js"><\/script>\r?\n/, '')
    .replace(/[ \t]*plugins: \[RevealNotes\],\r?\n/, '');
  if (ohnePlugin === html) throw new Error('Das Notizen-Plugin wurde in index.html nicht gefunden.');
  html = ohnePlugin;
  if (/class="notes"|RevealNotes|Moderation:/.test(html)) throw new Error('In der Schülerfassung stehen noch Notizen.');
  writeFileSync(join(nach, 'index.html'), html);

  console.log(`${p.name}: ${(groesse(nach) / 1024 / 1024).toFixed(1)} MB, index.html ${Math.round(vorher / 1024)} KB -> ${Math.round(html.length / 1024)} KB (ohne Notizen)`);
}
