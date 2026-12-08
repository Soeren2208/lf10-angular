// Erzeugt die Dateien für die IT von Rechnern, die von der Firma verwaltet werden und Pakete nur nach Freigabe bekommen.
//
//   node scripts/build-it-files.mjs
//
// Quelle sind die getesteten Kursprojekte (package.json und package-lock.json):
//   01-typescript-werkstatt/starter, 02-angular-einstieg/solution, 03-tv-serien/solution-ab05
// Daraus entstehen in static/downloads/it/:
//   package.json       alle direkten Pakete aller Projekte mit festen Versionen (aus den Lock-Dateien)
//   package-lock.json  alle Pakete einschließlich der indirekten, aufgelöst aus dieser package.json (npm install --package-lock-only)
//   alle-pakete.txt    dieselben Pakete als Liste name@version
//   LIESMICH.txt       Hinweise für die IT
// und static/downloads/lf10-versionen-fuer-die-it.zip mit diesen vier Dateien.
//
// Nach einer Änderung an einem Kursprojekt (neue Angular-Version, neues Paket) neu ausführen, die Dateien committen und pushen.
// Das Skript braucht Netz (npm löst die indirekten Pakete aus der Registry auf).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..');
const courseRepo = resolve(site, '..');
const outDir = join(site, 'static', 'downloads', 'it');
const zipFile = join(site, 'static', 'downloads', 'lf10-versionen-fuer-die-it.zip');

const projects = [
  { key: 'TypeScript-Werkstatt', dir: '01-typescript-werkstatt/starter' },
  { key: 'Ticket-Board', dir: '02-angular-einstieg/solution' },
  { key: 'TV-Serien', dir: '03-tv-serien/solution-ab05' },
  { key: 'Projekt-Starter', dir: '../lf10-ems-starter' },
];

// Bibliotheken für die Anmeldung im Projekt: Die Auszubildenden suchen sich selbst eine aus, die IT soll beide vorab freigeben können.
// Keine Kursprojekt-Abhängigkeit, deshalb mit fester Version hier eingetragen. Vor dem Ausführen mit `npm view <paket> version` prüfen.
const oidcLibraries = { 'angular-oauth2-oidc': '22.0.2', 'angular-auth-oidc-client': '22.0.3' };

// Docker-Images des Projekt-Starters (compose.yml im Starter). Größen: entpackt nach `docker images`, gerundet.
const dockerImages = [
  { name: 'postgres:13.3', size: '315 MB', registry: 'docker.io' },
  { name: 'redis:alpine', size: '120 MB', registry: 'docker.io' },
  { name: 'berndheidemann/employee-management-service-authentik:1.0.1', size: '200 MB', registry: 'docker.io' },
  { name: 'ghcr.io/goauthentik/server:2024.2.2', size: '715 MB', registry: 'ghcr.io' },
];

// 1. Direkte Pakete mit der Version, die in den Lock-Dateien tatsächlich installiert ist
const merged = { dependencies: {}, devDependencies: {} };
let node = '';
for (const project of projects) {
  const base = join(courseRepo, project.dir);
  if (!existsSync(join(base, 'package-lock.json'))) {
    console.error(`Keine package-lock.json in ${base}. Zuerst die Musterlösung bauen (node build-solution.mjs).`);
    process.exit(1);
  }
  const pkg = JSON.parse(readFileSync(join(base, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(base, 'package-lock.json'), 'utf8'));
  for (const section of ['dependencies', 'devDependencies']) {
    for (const name of Object.keys(pkg[section] ?? {})) {
      const version = lock.packages[`node_modules/${name}`]?.version;
      if (!version) throw new Error(`${project.key}: ${name} steht nicht im Lock.`);
      const target = merged[section];
      if (target[name] && target[name] !== version) throw new Error(`Konflikt bei ${name}: ${target[name]} (früher) gegen ${version} (${project.key}).`);
      target[name] = version;
    }
  }
  node ||= pkg.engines?.node ?? '';
}
Object.assign(merged.dependencies, oidcLibraries);
// Ein Paket steht nur in einem Abschnitt (Angular-Projekte: dependencies gewinnt)
for (const name of Object.keys(merged.dependencies)) delete merged.devDependencies[name];
const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

const rootPackage = {
  name: 'lf10-alle-versionen',
  version: '1.0.0',
  private: true,
  description:
    'Alle Bibliotheken und Werkzeuge aus Lernfeld 10 (TypeScript-Werkstatt, Ticket-Board, TV-Serien, Projekt-Starter) mit festen Versionen. Nur zum Bereitstellen der Pakete durch die IT, kein eigenes Projekt.',
  engines: { node: '^22.22.3 || ^24.15.0 || >=26' },
  dependencies: sorted(merged.dependencies),
  devDependencies: sorted(merged.devDependencies),
};

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'package.json'), JSON.stringify(rootPackage, null, 2) + '\n');

// 2. Indirekte Pakete auflösen, ohne etwas zu installieren
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const result = spawnSync(npm, ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], {
  cwd: outDir,
  encoding: 'utf8',
  shell: process.platform === 'win32',
});
if (result.status !== 0) {
  console.error(result.stdout, result.stderr);
  process.exit(1);
}

// 3. Liste name@version
const lock = JSON.parse(readFileSync(join(outDir, 'package-lock.json'), 'utf8'));
const ids = new Set();
for (const [path, entry] of Object.entries(lock.packages)) {
  if (!path.startsWith('node_modules/') || !entry.version) continue;
  ids.add(path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length) + '@' + entry.version);
}
const list = [...ids].sort((a, b) => a.localeCompare(b));
writeFileSync(join(outDir, 'alle-pakete.txt'), list.join('\n') + '\n');

// 4. Hinweise für die IT
const today = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const platform = list.filter((id) => /^(@esbuild|@rolldown|@parcel\/watcher-|@lmdb|@msgpackr|@oxc|@rollup|@napi-rs)/.test(id)).length;
writeFileSync(
  join(outDir, 'LIESMICH.txt'),
  [
    'Versionen für die IT – Lernfeld 10 (Angular mit TypeScript)',
    `Stand: ${today}`,
    '',
    'Wofür: Die Auszubildenden arbeiten mit Angular und TypeScript. Dafür werden Pakete aus der npm-Registry gebraucht.',
    'Diese Dateien nennen alle Pakete mit festen Versionen, damit sie freigegeben oder bereitgestellt werden können.',
    '',
    'Dateien',
    '  package.json        alle direkten Pakete aller Kursprojekte mit festen Versionen',
    `  package-lock.json   alle ${list.length} Pakete einschließlich der indirekten, mit Adresse (resolved) und Prüfsumme (integrity)`,
    '  alle-pakete.txt     dieselben Pakete als einfache Liste, eine Zeile je name@version',
    '',
    'Voraussetzung',
    '  Node.js ^22.22.3, ^24.15.0 oder >= 26 (empfohlen: aktuelle LTS-Version, getestet mit 26.13.1) und npm (getestet mit 11.20.0).',
    '  Für das Projekt am Ende des Lernfelds zusätzlich Docker (getestet mit Docker 27.5.1, Docker Compose v2).',
    '',
    'Docker-Images für das Projekt',
    '  Das Projekt startet den Employee-Service und den Anmeldeserver Authentik mit Docker Compose. Dafür werden diese Images gebraucht:',
    ...dockerImages.map((image) => `    ${image.name.padEnd(62)} ca. ${image.size}   (Registry ${image.registry})`),
    '  Die Images stammen von Docker Hub (docker.io) und vom GitHub Container Registry (ghcr.io).',
    '',
    'Prüfen oder bereitstellen',
    '  In einem leeren Ordner package.json und package-lock.json ablegen, dann: npm ci',
    '  So werden genau die Versionen aus package-lock.json geholt (oder in einen internen Paketspeicher übernommen).',
    '',
    'Hinweise',
    `  - Die Liste enthält auch plattformspezifische Pakete für mehrere Betriebssysteme (zum Beispiel @esbuild/*, @rolldown/*, @parcel/watcher-*, @oxc-*, insgesamt etwa ${platform}).`,
    '    Auf einem Rechner wird nur das passende geladen (zum Beispiel win32-x64).',
    '  - Die Kursprojekte benutzen Teilmengen dieser Liste. Die direkten Pakete haben genau diese Versionen. Bei indirekten Paketen können Patch-Versionen abweichen,',
    '    wenn ein Projekt ohne die Lock-Datei neu angelegt wird.',
    '  - Zur Laufzeit ruft die Anwendung in Tutorial 03 (Arbeitsblatt 5) api.tvmaze.com auf und lädt Bilder von static.tvmaze.com.',
    '  - In der freien Übung „Fachbuchregal“ ruft die Anwendung openlibrary.org auf; Titelbilder kommen von covers.openlibrary.org mit Weiterleitung zu archive.org und *.us.archive.org.',
    '  - Zum Projekt-Starter gehören auch zwei Bibliotheken für die Anmeldung (angular-oauth2-oidc, angular-auth-oidc-client). Die Auszubildenden wählen eine aus.',
    '  - Netzadressen für Docker: registry-1.docker.io, auth.docker.io und production.cloudflare.docker.com (Docker Hub), ghcr.io und pkg-containers.githubusercontent.com (GitHub Container Registry).',
    '    Die Container laufen auf dem eigenen Rechner (localhost, Ports 4200, 5432, 8089, 9000, 9443).',
    '',
  ].join('\n'),
);

// 5. Zip
rmSync(zipFile, { force: true });
const zip = spawnSync('tar', ['-a', '-cf', zipFile, '-C', outDir, 'package.json', 'package-lock.json', 'alle-pakete.txt', 'LIESMICH.txt'], { encoding: 'utf8' });
if (zip.status !== 0) {
  console.error('Zip nicht erstellt (tar mit Zip-Unterstützung nötig, unter Windows vorhanden):', zip.stderr);
  process.exit(1);
}
console.log(`Direkte Pakete: ${Object.keys(rootPackage.dependencies).length + Object.keys(rootPackage.devDependencies).length}`);
console.log(`Alle Pakete: ${list.length} (davon plattformspezifisch etwa ${platform})`);
console.log(`Geschrieben: ${outDir} und ${zipFile}`);
