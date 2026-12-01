// Gemeinsame Hilfen für die Textabgleiche (check-text-<stufe>.mjs): Das Arbeitsblatt wird mit den getesteten Stufen verglichen.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url)).replace(/\\/g, '/');
export const normalize = (text) => text.replace(/[ \t]+$/gm, '').trim();
export const print = process.argv.includes('--print');
export const problems = [];

export const readMdx = (name) => fs.readFileSync(`${root}website/docs-tutorial-03/${name}`, 'utf8').replace(/\r\n/g, '\n');
export const stageFile = (stage, path) => fs.readFileSync(`${root}03-tv-serien/stages/${stage}/src/${path}`, 'utf8').replace(/\r\n/g, '\n');

// So legt die Angular-CLI die Dateien an, die die Schüler ergänzen (Angular 22).
export const cliAppConfig = [
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes)',
  '  ]',
  '};',
].join('\n');

export const cliComponent = (className, selector, file) =>
  [
    "import { Component } from '@angular/core';",
    '',
    '@Component({',
    '  imports: [],',
    `  selector: '${selector}',`,
    `  styleUrl: './${file}.css',`,
    `  templateUrl: './${file}.html',`,
    '})',
    `export class ${className} {}`,
  ].join('\n');

// So legt die Angular-CLI (Version 22) einen Service, eine Klasse und ein Interface an.
export const cliService = (className) =>
  ["import { Service } from '@angular/core';", '', '@Service()', `export class ${className} {}`].join('\n');
export const cliClass = (className) => `export class ${className} {}`;
export const cliInterface = (name) => `export interface ${name} {}`;

/** Zeilen (1-basiert), die gegenüber dem vorigen Stand neu oder geändert sind (längste gemeinsame Teilfolge). */
export function changedLines(before, after) {
  const a = normalize(before).split('\n');
  const b = normalize(after).split('\n');
  const table = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const changed = [];
  let i = 0;
  let j = 0;
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      i++;
      j++;
    } else if (i < a.length && table[i + 1][j] >= table[i][j + 1]) {
      i++;
    } else {
      if (b[j].trim() !== '') changed.push(j + 1);
      j++;
    }
  }
  return changed;
}

export const notes = [];

/**
 * Die Zeilen, die im Arbeitsblatt hervorgehoben werden. Eine Zeile, die nur ein Komma am Ende dazubekommt, damit eine neue
 * Zeile folgen kann (`provideRouter(routes)` wird zu `provideRouter(routes),`), ist nicht neu und wird nicht hervorgehoben.
 * Sie wird als Hinweis gemeldet, damit der Auftrag im Arbeitsblatt das Komma nennt.
 */
export function highlightedLines(before, after, description = '') {
  const afterLines = normalize(after).split('\n');
  const beforeTexts = new Set(normalize(before).split('\n').map((line) => line.trim()));
  return changedLines(before, after).filter((number) => {
    const line = afterLines[number - 1].trim();
    const commaOnly = line.endsWith(',') && line.length >= 8 && beforeTexts.has(line.slice(0, -1));
    if (commaOnly) notes.push(`Hinweis ${description}: Zeile ${number} „${line}“ ist nur durch das Komma neu und wird nicht hervorgehoben. Der Auftrag im Arbeitsblatt muss das Komma nennen.`);
    return !commaOnly;
  });
}

export function toRanges(lines, text) {
  const all = normalize(text).split('\n');
  // Liegen zwischen zwei geänderten Zeilen nur Leerzeilen, gehören sie zu einem Bereich.
  const onlyBlankBetween = (first, second) => all.slice(first, second - 1).every((line) => line.trim() === '');
  const parts = [];
  for (let k = 0; k < lines.length; ) {
    let end = k;
    while (end + 1 < lines.length && onlyBlankBetween(lines[end], lines[end + 1])) end++;
    parts.push(lines[k] === lines[end] ? `${lines[k]}` : `${lines[k]}-${lines[end]}`);
    k = end + 1;
  }
  return parts.join(',');
}

/** Alle Blöcke mit title="…" im Arbeitsblatt, samt Hervorhebung {…}. */
export function blocksOf(mdx) {
  return [...mdx.matchAll(/```(\w+) title="([^"]+)"([^\n]*)\n([\s\S]*?)```/g)].map((match) => ({
    title: match[2],
    meta: (match[3].match(/\{([^}]*)\}/) ?? ['', ''])[1].replace(/\s/g, ''),
    code: match[4],
  }));
}

/**
 * Prüft die Erwartungen: [Titel, Nummer des Blocks mit diesem Titel, erwarteter Text,
 * vorheriger Stand (null = keine Hervorhebung erwartet), Beschreibung].
 */
export function checkBlocks(blocks, expectations, mdxName) {
  // Mit --fix werden die Blöcke im Arbeitsblatt auf den erwarteten Text und die erwartete Hervorhebung gesetzt.
  if (process.argv.includes('--fix') && mdxName) {
    fixMdx(mdxName, expectations);
    blocks = blocksOf(readMdx(mdxName));
  }
  for (const [title, index, expected, previous, description] of expectations) {
    const block = blocks.filter((candidate) => candidate.title === title)[index];
    if (!block) {
      problems.push(`${description}: Block Nr. ${index + 1} mit dem Titel ${title} fehlt im Arbeitsblatt.`);
      continue;
    }
    if (normalize(block.code) !== normalize(expected)) {
      problems.push(`${description}: Der Block entspricht nicht dem erwarteten Zustand.\n--- erwartet:\n${expected}`);
    }
    if (previous !== null) {
      const expectedMeta = toRanges(highlightedLines(previous, expected, description), expected);
      if (print) console.log(`${description}: {${expectedMeta}}`);
      else if (block.meta !== expectedMeta) problems.push(`${description}: Hervorhebung {${block.meta}} statt {${expectedMeta}}.`);
    } else if (!print && block.meta !== '') {
      problems.push(`${description}: Dieser Block soll keine Hervorhebung haben.`);
    }
  }
}

/** Schreibt die erwarteten Blöcke (Text und Hervorhebung) ins Arbeitsblatt. Die Titel der Blöcke müssen schon stimmen. */
function fixMdx(mdxName, expectations) {
  const file = `${root}website/docs-tutorial-03/${mdxName}`;
  const original = fs.readFileSync(file, 'utf8');
  const crlf = original.includes('\r\n');
  let text = original.replace(/\r\n/g, '\n');
  const matches = [...text.matchAll(/```(\w+) title="([^"]+)"([^\n]*)\n([\s\S]*?)```/g)];
  const edits = [];
  for (const [title, index, expected, previous] of expectations) {
    const match = matches.filter((candidate) => candidate[2] === title)[index];
    if (!match) continue;
    const meta = previous !== null ? toRanges(highlightedLines(previous, expected, title), expected) : '';
    const header = '```' + match[1] + ' title="' + title + '"' + (meta ? ` {${meta}}` : '');
    edits.push({ start: match.index, end: match.index + match[0].length, text: header + '\n' + normalize(expected) + '\n```' });
  }
  for (const edit of edits.sort((a, b) => b.start - a.start)) text = text.slice(0, edit.start) + edit.text + text.slice(edit.end);
  fs.writeFileSync(file, crlf ? text.replace(/\n/g, '\r\n') : text);
}

export function finish(okMessage) {
  if (notes.length) console.log([...new Set(notes)].join('\n'));
  if (!print) {
    console.log(problems.length ? problems.join('\n\n') : okMessage);
    process.exit(problems.length ? 1 : 0);
  } else if (problems.length) {
    console.log('\n' + problems.join('\n\n'));
  }
}
