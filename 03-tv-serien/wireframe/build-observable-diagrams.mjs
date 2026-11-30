// Zeichnet die Grafiken zu Observables für Tutorial 03 (TV-Serien) als SVG.
//   node build-observable-diagrams.mjs  ->  website/static/img/tutorial-03/03-observable-strom.svg, 04-observable-pipe.svg, 05-observable-catcherror.svg
//
// Alle Namen im Skript sind englisch, die Beschriftungen in den Bildern deutsch.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, '..', '..', 'website', 'static', 'img', 'tutorial-03');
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
const rect = (x, y, w, h, { fill = '#ffffff', stroke = LINE, dash = false, radius = 8, strokeWidth = 1.5 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
const label = (x, y, content, { size = 15, weight = 400, fill = INK, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${FONT}>${esc(content)}</text>`;
const line = (x1, y1, x2, y2, { stroke = LINE, width = 2, dash = false } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
/** Pfeil von links nach rechts mit Spitze. */
const arrow = (x1, y, x2, { stroke = LINE, width = 2, dash = false } = {}) =>
  line(x1, y, x2 - 8, y, { stroke, width, dash }) + `<polygon points="${x2},${y} ${x2 - 10},${y - 5} ${x2 - 10},${y + 5}" fill="${stroke}"/>`;
const dot = (x, y, { fill = INK, radius = 13 } = {}) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}"/>`;
const cross = (x, y, { stroke = ERROR } = {}) =>
  line(x - 11, y - 11, x + 11, y + 11, { stroke, width: 4 }) + line(x + 11, y - 11, x - 11, y + 11, { stroke, width: 4 });
const complete = (x, y) => line(x, y - 16, x, y + 16, { stroke: INK, width: 4 });

const svg = (width, height, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">` +
  `<rect width="${width}" height="${height}" fill="#ffffff"/>${body}</svg>\n`;

// --- 1. Ein Observable ist ein Datenstrom --------------------------------------------------------
{
  const rows = [
    { y: 76, name: 'Antwort des Servers', note: 'genau ein Wert, dann Schluss' },
    { y: 152, name: 'Der Server antwortet nicht', note: 'ein Fehler, dann Schluss' },
    { y: 228, name: 'Eingaben in einem Suchfeld', note: 'viele Werte, kein festes Ende' },
  ];
  let body = '';
  for (const row of rows) {
    body += label(28, row.y - 4, row.name, { size: 15, weight: 700 });
    body += label(28, row.y + 16, row.note, { size: 13, fill: MUTED });
    body += arrow(290, row.y, 920);
  }
  // Zeile 1: ein Wert, dann complete
  body += dot(470, 76) + label(470, 56, 'die Serien', { size: 12, fill: MUTED, anchor: 'middle' }) + complete(640, 76);
  // Zeile 2: ein Fehler
  body += cross(540, 152);
  // Zeile 3: viele Werte, kein Ende
  for (const x of [340, 420, 470, 590, 680, 790]) body += dot(x, 228, { radius: 11 });
  body += label(868, 234, '…', { size: 26, fill: MUTED, anchor: 'middle' });
  body += label(920, 112, 'Zeit', { size: 13, fill: MUTED, anchor: 'end' });
  // Legende
  body += rect(28, 276, 904, 54, { fill: FILL, stroke: LINE });
  body += dot(60, 303, { radius: 10 }) + label(78, 308, 'next: ein Wert ist da', { size: 14 });
  body += complete(300, 303) + label(312, 308, 'complete: es kommt nichts mehr', { size: 14 });
  body += cross(580, 303) + label(600, 308, 'error: etwas ging schief, dann Schluss', { size: 14 });
  writeFileSync(join(target, '03-observable-strom.svg'), svg(960, 350, body, 'Drei Zeitachsen: Die Antwort eines Servers ist ein Wert und dann das Ende, ein Fehler ist ein Kreuz, die Eingaben in einem Suchfeld sind viele Werte ohne Ende'));
}

// --- 2. Mit pipe in den Strom eingreifen -----------------------------------------------------------
{
  let body = '';
  const y = 110;
  const boxes = [
    { x: 24, w: 140, title: 'Server', sub: 'liefert JSON', fill: FILL },
    { x: 244, w: 210, title: 'http.get<ShowDto[]>', sub: 'Observable<ShowDto[]>', fill: '#ffffff' },
    { x: 534, w: 190, title: 'pipe: map', sub: 'ShowDto[] → Show[]', fill: NOTE_FILL },
    { x: 804, w: 140, title: 'subscribe', sub: 'next: Serien ins Signal', fill: FILL },
  ];
  for (const box of boxes) {
    body += rect(box.x, y - 38, box.w, 76, { fill: box.fill, stroke: INK, strokeWidth: 2 });
    body += label(box.x + box.w / 2, y - 6, box.title, { size: 15, weight: 700, anchor: 'middle' });
    body += label(box.x + box.w / 2, y + 16, box.sub, { size: 12, fill: MUTED, anchor: 'middle' });
  }
  const gaps = [
    { from: 164, to: 244, text: 'JSON' },
    { from: 454, to: 534, text: 'ShowDto[]' },
    { from: 724, to: 804, text: 'Show[]' },
  ];
  for (const gap of gaps) {
    body += arrow(gap.from, y, gap.to, { stroke: INK });
    body += dot((gap.from + gap.to) / 2, y - 24, { radius: 7 });
    body += label((gap.from + gap.to) / 2, y + 26, gap.text, { size: 12, fill: MUTED, anchor: 'middle' });
  }
  // Klammer: bis hier nur beschrieben
  body += line(244, 176, 724, 176, { stroke: MUTED, width: 2 });
  body += line(244, 168, 244, 176, { stroke: MUTED, width: 2 }) + line(724, 168, 724, 176, { stroke: MUTED, width: 2 });
  body += label(484, 200, 'Das ist das Observable: ein Strom, in den du Stationen einbaust.', { size: 14, fill: INK, anchor: 'middle' });
  body += label(484, 220, 'Bis hier ist nur beschrieben. Es fließt noch nichts.', { size: 14, fill: MUTED, anchor: 'middle' });
  body += rect(764, 168, 180, 56, { fill: NOTE_FILL, stroke: INK, strokeWidth: 1.5 });
  body += label(854, 192, 'Erst subscribe', { size: 14, weight: 700, anchor: 'middle' });
  body += label(854, 211, 'dreht den Hahn auf.', { size: 14, anchor: 'middle' });
  writeFileSync(join(target, '04-observable-pipe.svg'), svg(968, 250, body, 'Der Weg einer Antwort: Server, http.get als Observable, die Station map in pipe, subscribe am Ende. Erst subscribe lässt etwas fließen'));
}

// --- 3. catchError greift nur auf dem Fehlerweg ein -----------------------------------------------
{
  let body = '';
  const top = 90;
  const bottom = 230;
  body += label(24, 36, 'Weg der Werte (next)', { size: 14, weight: 700, fill: INK });
  body += label(24, 176, 'Weg des Fehlers (error)', { size: 14, weight: 700, fill: ERROR });
  // Server
  body += rect(24, top - 38, 130, 76, { fill: FILL, stroke: INK, strokeWidth: 2 });
  body += label(89, top + 5, 'Server', { size: 15, weight: 700, anchor: 'middle' });
  body += rect(24, bottom - 38, 130, 76, { fill: ERROR_FILL, stroke: ERROR, strokeWidth: 2 });
  body += label(89, bottom - 4, 'Server', { size: 15, weight: 700, anchor: 'middle' });
  body += label(89, bottom + 16, 'antwortet nicht', { size: 12, fill: ERROR, anchor: 'middle' });
  // Stationen
  body += rect(300, top - 38, 190, 76, { fill: NOTE_FILL, stroke: INK, strokeWidth: 2 });
  body += label(395, top - 6, 'map', { size: 15, weight: 700, anchor: 'middle' });
  body += label(395, top + 16, 'ShowDto[] → Show[]', { size: 12, fill: MUTED, anchor: 'middle' });
  body += rect(520, bottom - 38, 240, 76, { fill: NOTE_FILL, stroke: ERROR, strokeWidth: 2 });
  body += label(640, bottom - 6, 'catchError', { size: 15, weight: 700, anchor: 'middle' });
  body += label(640, bottom + 16, 'HttpErrorResponse → ApiError', { size: 12, fill: MUTED, anchor: 'middle' });
  // subscribe
  body += rect(820, top - 38, 130, 76, { fill: FILL, stroke: INK, strokeWidth: 2 });
  body += label(885, top - 6, 'subscribe', { size: 15, weight: 700, anchor: 'middle' });
  body += label(885, top + 16, 'next', { size: 12, fill: MUTED, anchor: 'middle' });
  body += rect(820, bottom - 38, 130, 76, { fill: ERROR_FILL, stroke: ERROR, strokeWidth: 2 });
  body += label(885, bottom - 6, 'subscribe', { size: 15, weight: 700, anchor: 'middle' });
  body += label(885, bottom + 16, 'error', { size: 12, fill: ERROR, anchor: 'middle' });
  // Pfeile oben: Server -> map -> (vorbei an catchError) -> subscribe
  body += arrow(154, top, 300, { stroke: INK }) + dot(227, top - 22, { radius: 7 });
  body += arrow(490, top, 820, { stroke: INK }) + dot(655, top - 22, { radius: 7 });
  body += label(655, top + 22, 'catchError lässt Werte unbehelligt vorbei', { size: 12, fill: MUTED, anchor: 'middle' });
  // Pfeile unten: Server -> (vorbei an map) -> catchError -> subscribe
  body += arrow(154, bottom, 520, { stroke: ERROR }) + cross(337, bottom - 22, { stroke: ERROR }).replace(/stroke-width="4"/g, 'stroke-width="3"');
  body += label(337, bottom + 28, 'map lässt Fehler unbehelligt vorbei', { size: 12, fill: MUTED, anchor: 'middle' });
  body += arrow(760, bottom, 820, { stroke: ERROR });
  body += label(790, bottom - 12, 'ApiError', { size: 11, fill: ERROR, anchor: 'middle' });
  // Fußzeile
  body += rect(24, 296, 926, 44, { fill: FILL, stroke: LINE });
  body += label(487, 324, 'catchError ist eine Station, die nur auf dem Fehlerweg etwas tut: Sie bekommt den Fehler und ersetzt ihn.', { size: 14, anchor: 'middle' });
  writeFileSync(join(target, '05-observable-catcherror.svg'), svg(974, 360, body, 'Zwei Wege: Werte laufen durch map zu subscribe, ein Fehler läuft an map vorbei durch catchError, das ihn in einen ApiError übersetzt'));
}

console.log('Grafiken geschrieben nach', target);
