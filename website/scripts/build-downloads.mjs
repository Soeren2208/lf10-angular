// Erzeugt die Zip-Dateien für Schüler, die auf ihrem Rechner nicht klonen dürfen.
//
//   node scripts/build-downloads.mjs
//
// Quelle sind die lokalen Klone neben diesem Repository, also genau der Stand, den ein `git clone` liefern würde:
//   ../../lf10-typescript-werkstatt  ->  static/downloads/lf10-typescript-werkstatt.zip  (Starter der TypeScript-Werkstatt)
//   ../../lf10-tvshows-api           ->  static/downloads/lf10-tvshows-api.zip           (Server für das TV-Serien-Tutorial)
//   ../../lf10-ems-starter           ->  static/downloads/lf10-ems-starter.zip           (Starter für das Projekt am Ende des Lernfelds)
//
// Die Zip-Dateien enthalten nur versionierte Dateien (kein node_modules, kein .git) in einem Ordner mit dem Namen des
// Projekts. Sie werden ins Repository eingecheckt und mit der Seite veröffentlicht. Nach einer Änderung an einem der
// beiden Projekte (zum Beispiel nach `01-typescript-werkstatt/publish-starter.mjs --push`) diesen Befehl neu ausführen,
// die Dateien committen und pushen.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..');
const courseRepo = resolve(site, '..');
const outDir = join(site, 'static', 'downloads');

const projects = [
  { name: 'lf10-typescript-werkstatt', clone: resolve(courseRepo, '..', 'lf10-typescript-werkstatt') },
  { name: 'lf10-tvshows-api', clone: resolve(courseRepo, '..', 'lf10-tvshows-api') },
  { name: 'lf10-ems-starter', clone: resolve(courseRepo, '..', 'lf10-ems-starter') },
];

function git(args, cwd) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(`git ${args.join(' ')} fehlgeschlagen:\n${result.stdout ?? ''}${result.stderr ?? ''}`);
    process.exit(1);
  }
  return (result.stdout ?? '').trim();
}

mkdirSync(outDir, { recursive: true });
for (const project of projects) {
  if (!existsSync(join(project.clone, '.git'))) {
    console.error(`Der Klon fehlt: ${project.clone}\nLege ihn neben dieses Repository: git clone https://github.com/Soeren2208/${project.name}.git`);
    process.exit(1);
  }
  const dirty = git(['status', '--porcelain'], project.clone);
  if (dirty) console.warn(`Achtung: ${project.name} hat nicht committete Änderungen. Das Archiv enthält nur den letzten Commit.\n${dirty}`);
  git(['fetch', 'origin'], project.clone);
  const head = git(['rev-parse', 'HEAD'], project.clone);
  const remote = git(['rev-parse', 'origin/main'], project.clone);
  if (head !== remote) console.warn(`Achtung: ${project.name} steht nicht auf dem Stand von GitHub (lokal ${head.slice(0, 7)}, GitHub ${remote.slice(0, 7)}).`);
  const out = join(outDir, `${project.name}.zip`);
  git(['archive', '--format=zip', `--prefix=${project.name}/`, '-o', out, 'HEAD'], project.clone);
  console.log(`${project.name}.zip  (${Math.round(statSync(out).size / 1024)} KB, Stand ${head.slice(0, 7)})`);
}

// Der Server der freien Übung liegt in diesem Repository selbst (kein eigenes Repository). Auch hier nur der letzte Commit.
const own = join(outDir, 'lf10-bookshelf-api.zip');
if (git(['status', '--porcelain', '--', '04-fachbuchregal/server'], courseRepo)) {
  console.warn('Achtung: 04-fachbuchregal/server hat nicht committete Änderungen. Das Archiv enthält nur den letzten Commit.');
}
git(['archive', '--format=zip', '--prefix=lf10-bookshelf-api/', '-o', own, 'HEAD:04-fachbuchregal/server'], courseRepo);
console.log(`lf10-bookshelf-api.zip  (${Math.round(statSync(own).size / 1024)} KB)`);
