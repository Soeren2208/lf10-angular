// Baut die Musterlösung von Tutorial 03 (TV-Serien) für eine Stufe neu auf und prüft sie.
//
//   node build-solution.mjs --stage=ab01    Stand am Ende von AB 01: solution-ab01/ (Quelltexte aus stages/ab01/)
//   node build-solution.mjs --stage=ab02 --keep   vorhandenes Projekt behalten, nur die Quelltexte neu kopieren
//   node build-solution.mjs --stage=ab01 --no-e2e  ohne den Browser-Test
//
// Gedacht auch als Jahresprüfung: Mit der dann aktuellen Angular-CLI entsteht das Projekt frisch. Bricht eine neue
// Version etwas, zeigt es sich hier (Build-Fehler oder Fehler im Browser-Test) und nicht erst im Unterricht.
//
// Der Browser-Test braucht den Mini-Server (Repo lf10-tvshows-api). Er wird neben diesem Repository erwartet
// (../../lf10-tvshows-api) oder über die Umgebungsvariable TVSHOWS_API angegeben.
//
// Die Schüler bekommen kein Starter-Projekt. Sie legen ihr Projekt selbst an. Dieses Skript ist nur für die Lehrkraft.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const stageArg = process.argv.find((arg) => arg.startsWith('--stage='));
const stage = stageArg ? stageArg.slice('--stage='.length) : null;
if (!stage) {
  console.error('Bitte eine Stufe angeben, zum Beispiel: node build-solution.mjs --stage=ab01');
  process.exit(1);
}
const solution = join(here, `solution-${stage}`);
const overlay = join(here, 'stages', stage);
const keep = process.argv.includes('--keep');
const withE2e = !process.argv.includes('--no-e2e');

if (!existsSync(overlay)) {
  console.error(`Quelltexte nicht gefunden: ${overlay}`);
  process.exit(1);
}

// Angular 22 verlangt Node ^22.22.3 || ^24.15.0 || >=26. Ist die installierte Version zu alt, hilft ein vorgeschaltetes Node 26.
function nodeOk() {
  const [major, minor, patch] = process.versions.node.split('.').map(Number);
  if (major >= 26) return true;
  if (major === 24) return minor >= 15;
  if (major === 22) return minor > 22 || (minor === 22 && patch >= 3);
  return false;
}
const prefix = nodeOk() ? '' : 'npx -y -p node@26 ';
if (prefix) console.log('Installiertes Node ist für Angular 22 zu alt, nutze npx -p node@26.');

function run(command, cwd) {
  console.log(`\n$ ${command}   (in ${cwd.replace(here, '.')})`);
  const result = spawnSync(command, { cwd, shell: true, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`Fehlgeschlagen: ${command}`);
    process.exit(result.status ?? 1);
  }
}

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const source = join(from, entry);
    const target = join(to, entry);
    if (statSync(source).isDirectory()) copyTree(source, target);
    else cpSync(source, target);
  }
}

// 1. Projekt anlegen, wie es die Schüler tun, und Bootstrap installieren
if (!keep || !existsSync(solution)) {
  rmSync(solution, { recursive: true, force: true });
  run(
    `${prefix}npx -y @angular/cli@latest new tvshows --directory ${solution.split(/[\\/]/).pop()} --defaults --skip-git --skip-tests --package-manager npm`,
    here,
  );
}
if (!existsSync(join(solution, 'node_modules', 'bootstrap')) || !existsSync(join(solution, 'node_modules', 'bootstrap-icons'))) {
  run(`${prefix}npm install bootstrap bootstrap-icons --no-audit --no-fund`, solution);
}

// 2. Quelltexte der Stufe darüberlegen
copyTree(overlay, solution);
rmSync(join(solution, 'src', 'app', 'app.spec.ts'), { force: true });

// 2b. Seitentitel und Sprache (Aufgabe 1 der Schüler): lang="de" und <title>TV-Serien</title>
const indexHtml = join(solution, 'src', 'index.html');
writeFileSync(
  indexHtml,
  readFileSync(indexHtml, 'utf8').replace('lang="en"', 'lang="de"').replace(/<title>.*<\/title>/, '<title>TV-Serien</title>'),
);

// 3. Bauen
run(`${prefix}npm run build`, solution);

// 4. Browser-Test der Abläufe aus den Arbeitsblättern (mit dem Mini-Server) und Textabgleich
if (withE2e) {
  if (!existsSync(join(here, 'e2e', 'node_modules'))) run('npm install --no-audit --no-fund', join(here, 'e2e'));
  run(`node verify.mjs --stage=${stage} ${prefix ? '--node26' : ''}`, join(here, 'e2e'));
  run(`node check-text.mjs ${stage}`, join(here, 'e2e'));
}
console.log('\nMusterlösung gebaut' + (withE2e ? ' und geprüft.' : '.'));
