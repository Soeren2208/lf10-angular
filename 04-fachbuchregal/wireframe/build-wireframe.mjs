// Zeichnet die Wireframes für die freie Übung „Fachbuchregal“ als SVG.
//   node build-wireframe.mjs   ->  website/static/img/tutorial-04/01-regal.svg, 02-buch.svg, 03-aufnehmen.svg
//
// Alle Namen im Skript sind englisch, die Beschriftungen in den Bildern deutsch.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, '..', '..', 'website', 'static', 'img', 'tutorial-04');
mkdirSync(target, { recursive: true });

const INK = '#2b2f36';
const MUTED = '#6b7280';
const LINE = '#9aa1ab';
const FILL = '#f5f6f8';
const ERROR = '#b42318';
const ERROR_FILL = '#fdecea';
const NOTE_FILL = '#fff4d6';
const FONT = "font-family=\"system-ui, 'Segoe UI', Arial, sans-serif\"";

const esc = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = (x, y, w, h, { fill = '#ffffff', stroke = LINE, dash = false, radius = 6, strokeWidth = 1.5 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
const text = (x, y, content, { size = 15, weight = 400, fill = INK, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${FONT}>${esc(content)}</text>`;
const button = (x, y, w, label, { primary = false, muted = false } = {}) =>
  rect(x, y, w, 30, { fill: primary ? INK : '#ffffff', stroke: muted ? LINE : INK, radius: 5 }) +
  text(x + w / 2, y + 20, label, { size: 13, weight: 600, fill: primary ? '#ffffff' : muted ? MUTED : INK, anchor: 'middle' });
const input = (x, y, w, placeholder) => rect(x, y, w, 34, { radius: 4 }) + text(x + 10, y + 22, placeholder, { size: 13, fill: MUTED });
const lines = (x, y, w, count) =>
  Array.from({ length: count }, (_, i) => `<line x1="${x}" y1="${y + i * 16}" x2="${x + (i === count - 1 ? w * 0.6 : w)}" y2="${y + i * 16}" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>`).join('');
const badge = (x, y, label, available) =>
  rect(x, y, available ? 74 : 92, 20, { fill: available ? '#e3f2e8' : NOTE_FILL, stroke: available ? '#2e7d4f' : '#b7791f', radius: 10 }) +
  text(x + (available ? 37 : 46), y + 14, label, { size: 11, weight: 700, anchor: 'middle' });
// Titelbild als Fläche mit Diagonalen; ohne Bild steht der Platzhaltertext darin
const cover = (x, y, w, h, placeholder = false) =>
  rect(x, y, w, h, { fill: FILL }) +
  (placeholder
    ? text(x + w / 2, y + h / 2 + 4, 'Kein Titelbild', { size: 12, fill: MUTED, anchor: 'middle' })
    : `<path d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}" stroke="${LINE}" stroke-width="1"/>`);

const navigation = (active) =>
  rect(20, 20, 1000, 52, { fill: FILL, stroke: INK, radius: 8, strokeWidth: 2 }) +
  text(44, 52, 'Fachbuchregal', { size: 18, weight: 700 }) +
  text(820, 52, 'Regal', { size: 15, weight: active === 'shelf' ? 700 : 400, fill: active === 'shelf' ? INK : MUTED }) +
  text(890, 52, 'Buch aufnehmen', { size: 15, weight: active === 'add' ? 700 : 400, fill: active === 'add' ? INK : MUTED });

function svg(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">
<rect width="${width}" height="${height}" fill="#ffffff"/>
${body}
</svg>
`;
}

// ---------------------------------------------------------------------------------------------------
//  Bild 1: das Regal mit Kacheln
// ---------------------------------------------------------------------------------------------------
function shelfScreen() {
  let body = navigation('shelf');
  body += text(44, 118, 'Regal', { size: 26, weight: 700 });
  body += input(760, 92, 240, 'Titel oder Autor filtern (Zusatz)');
  const books = [
    ['Titel', 'Autor', true, false],
    ['Titel', 'Autor', false, false],
    ['Titel', 'Autor', true, false],
    ['HiTec Richtlinien', 'HiTec GmbH', true, true],
  ];
  books.forEach(([title, author, available, placeholder], i) => {
    const x = 44 + i * 245;
    body += rect(x, 150, 220, 300, { radius: 8 });
    body += cover(x + 10, 160, 200, 170, placeholder);
    body += text(x + 14, 356, title, { size: 15, weight: 700 });
    body += text(x + 14, 378, author, { size: 13, fill: MUTED });
    body += badge(x + 14, 392, available ? 'verfügbar' : 'ausgeliehen', available);
    body += text(x + 14, 434, 'Klick öffnet das Buch', { size: 11, fill: MUTED });
  });
  body += rect(44, 478, 460, 62, { fill: NOTE_FILL, stroke: '#b7791f' });
  body += text(60, 504, 'Beim Laden: „Bücher werden geladen …“', { size: 14 });
  body += text(60, 526, 'Auf schmalen Fenstern rücken die Kacheln untereinander.', { size: 13, fill: MUTED });
  body += rect(530, 478, 470, 62, { fill: ERROR_FILL, stroke: ERROR });
  body += text(546, 514, 'Der Server ist nicht erreichbar.', { size: 14, fill: ERROR, weight: 600 });
  body += button(830, 494, 150, 'Erneut versuchen');
  return svg(1040, 565, 'Wireframe des Regals: Navigation, Kacheln mit Titelbild, Titel, Autor und Verfügbarkeit, Ladehinweis und Fehlermeldung', body);
}

// ---------------------------------------------------------------------------------------------------
//  Bild 2: ein Buch
// ---------------------------------------------------------------------------------------------------
function bookScreen() {
  let body = navigation('none');
  body += text(44, 108, '← Zurück zum Regal', { size: 14, fill: MUTED });
  body += cover(44, 130, 220, 290);
  body += text(296, 156, 'Titel des Buchs', { size: 26, weight: 700 });
  body += text(296, 184, 'Autor · Erscheinungsjahr', { size: 15, fill: MUTED });
  body += badge(296, 200, 'verfügbar', true);
  body += text(296, 248, 'Wer leiht das Buch aus?', { size: 14 });
  body += input(296, 258, 300, 'Name');
  body += button(606, 260, 110, 'Ausleihen', { primary: true });
  body += text(296, 336, 'Beschreibung', { size: 18, weight: 700 });
  body += lines(296, 360, 400, 4);
  body += text(296, 446, 'Oder: „Zu diesem Buch gibt es keine Beschreibung.“', { size: 13, fill: MUTED });
  body += button(296, 466, 180, 'Aussortieren (Zusatz)', { muted: true });

  body += rect(750, 130, 250, 130, { fill: NOTE_FILL, stroke: '#b7791f' });
  body += text(766, 156, 'Wenn ausgeliehen:', { size: 14, weight: 700 });
  body += badge(766, 170, 'ausgeliehen', false);
  body += text(766, 214, 'an Aylin', { size: 14 });
  body += button(766, 224, 120, 'Zurückgeben', { primary: true });

  body += rect(750, 280, 250, 80, { fill: ERROR_FILL, stroke: ERROR });
  body += text(766, 306, 'Das Buch ist schon an', { size: 13, fill: ERROR });
  body += text(766, 326, 'Aylin ausgeliehen.', { size: 13, fill: ERROR });
  body += text(766, 348, '(jemand war schneller)', { size: 12, fill: MUTED });
  return svg(1040, 520, 'Wireframe eines Buchs: Titelbild, Angaben, Ausleihen oder Zurückgeben, Beschreibung und Fehlermeldung', body);
}

// ---------------------------------------------------------------------------------------------------
//  Bild 3: Buch aufnehmen
// ---------------------------------------------------------------------------------------------------
function addScreen() {
  let body = navigation('add');
  body += text(44, 118, 'Buch aufnehmen', { size: 26, weight: 700 });
  body += text(44, 150, 'Titel oder Autor in der Open Library suchen', { size: 14 });
  body += input(44, 160, 520, 'z. B. spring boot');
  body += button(576, 162, 90, 'Suchen', { primary: true });
  [false, true, false, false].forEach((onShelf, i) => {
    const x = 44 + i * 245;
    body += rect(x, 220, 220, 300, { radius: 8 });
    body += cover(x + 10, 230, 200, 170, i === 3);
    body += text(x + 14, 426, 'Titel', { size: 15, weight: 700 });
    body += text(x + 14, 448, 'Autor', { size: 13, fill: MUTED });
    body += onShelf ? button(x + 14, 470, 192, 'Steht im Regal', { muted: true }) : button(x + 14, 470, 192, 'Ins Regal stellen', { primary: true });
  });
  body += rect(44, 548, 460, 40, { fill: NOTE_FILL, stroke: '#b7791f' });
  body += text(60, 574, '„Die Suche läuft …“ oder „Keine Treffer.“', { size: 14 });
  body += rect(530, 548, 470, 40, { fill: ERROR_FILL, stroke: ERROR });
  body += text(546, 574, 'Die Open Library ist nicht erreichbar.  [Erneut versuchen]', { size: 14, fill: ERROR });
  return svg(1040, 610, 'Wireframe Buch aufnehmen: Suchfeld, Treffer als Kacheln mit Knopf Ins Regal stellen oder Steht im Regal, Hinweise für Laden, keine Treffer und Fehler', body);
}

writeFileSync(join(target, '01-regal.svg'), shelfScreen());
writeFileSync(join(target, '02-buch.svg'), bookScreen());
writeFileSync(join(target, '03-aufnehmen.svg'), addScreen());
console.log('Drei Wireframes geschrieben nach', target);
