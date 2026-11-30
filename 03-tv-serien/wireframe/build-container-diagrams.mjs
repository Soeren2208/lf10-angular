// Zeichnet die Bilder „Hauptansicht und Kinder“ für Tutorial 03 (TV-Serien) als SVG.
//   node build-container-diagrams.mjs  ->  website/static/img/tutorial-03/06-hauptansicht-und-kinder.svg (AB 01, spätere Teile gestrichelt)
//                                          website/static/img/tutorial-03/07-hauptansicht-und-kinder-komplett.svg (AB 05, alles da)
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
const NOTE_FILL = '#fff4d6';
const OUT = '#1d4ed8'; // Ausgänge: Ereignisse nach oben
const FONT = "font-family=\"system-ui, 'Segoe UI', Arial, sans-serif\"";

const esc = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = (x, y, w, h, { fill = '#ffffff', stroke = LINE, dash = false, radius = 8, strokeWidth = 1.5 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ' stroke-dasharray="7 5"' : ''}/>`;
const label = (x, y, content, { size = 14, weight = 400, fill = INK, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${FONT}>${esc(content)}</text>`;
const line = (x1, y1, x2, y2, { stroke = LINE, width = 2, dash = false } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${dash ? ' stroke-dasharray="7 5"' : ''}/>`;
const down = (x, y1, y2, { stroke = INK, dash = false } = {}) =>
  line(x, y1, x, y2 - 9, { stroke, width: 2.5, dash }) + `<polygon points="${x},${y2} ${x - 6},${y2 - 11} ${x + 6},${y2 - 11}" fill="${stroke}"/>`;
const up = (x, y1, y2, { stroke = OUT, dash = false } = {}) =>
  line(x, y1, x, y2 + 9, { stroke, width: 2.5, dash }) + `<polygon points="${x},${y2} ${x - 6},${y2 + 11} ${x + 6},${y2 + 11}" fill="${stroke}"/>`;

/** Ein Kasten mit Titel und bis zu zwei Zeilen. Gestrichelt und blass, wenn der Teil noch nicht gebaut ist. */
function box(x, y, w, h, title, lines, { later = false, fill = '#ffffff' } = {}) {
  let body = rect(x, y, w, h, { fill: later ? FILL : fill, stroke: later ? LINE : INK, dash: later, strokeWidth: later ? 1.5 : 2 });
  body += label(x + w / 2, y + 26, title, { size: 16, weight: 700, fill: later ? MUTED : INK, anchor: 'middle' });
  lines.forEach((entry, index) => {
    body += label(x + w / 2, y + 50 + index * 22, entry.text, { size: 13, fill: later ? MUTED : (entry.fill ?? INK), anchor: 'middle' });
  });
  return body;
}

function picture({ complete }) {
  const width = 960;
  const mainY = 190;
  const mainH = 80;
  const wallY = 308;
  const childY = 346;
  const childH = complete ? 104 : 104;
  const later = !complete;
  let body = '';

  // Services
  body += box(200, 28, 270, 74, 'ShowService', [{ text: 'hält die Serien als Signals' }]);
  body += box(490, 28, 270, 74, 'TvmazeService', [{ text: later ? 'folgt in AB 05' : 'lädt Bild und Beschreibung' }], { later });
  // Pfeile Services <-> Hauptansicht
  body += down(320, 102, mainY, { stroke: INK }) + up(350, mainY, 102, { stroke: OUT });
  body += down(610, 102, mainY, { stroke: later ? LINE : INK, dash: later }) + up(640, mainY, 102, { stroke: later ? LINE : OUT, dash: later });
  // Hauptansicht
  body += rect(24, mainY, 912, mainH, { fill: NOTE_FILL, stroke: INK, strokeWidth: 2 });
  body += label(480, mainY + 28, 'MainView (Container)', { size: 17, weight: 700, anchor: 'middle' });
  body += label(480, mainY + 54, 'holt aus den Services  ·  gibt nach unten  ·  reicht Ereignisse an die Services weiter', { size: 14, anchor: 'middle' });
  body += label(480, mainY + 72, 'rechnet nicht viel und zeigt nichts selbst an', { size: 12, fill: MUTED, anchor: 'middle' });

  // Mauer
  body += line(24, wallY, 936, wallY, { stroke: ERROR, width: 2, dash: true });
  // Die Beschriftungen stehen zwischen den Pfeilen der Kinder (bei x = 134/186, 454/506 und 774/826).
  body += rect(200, wallY - 13, 248, 26, { fill: '#ffffff', stroke: ERROR, radius: 13, strokeWidth: 1.5 });
  body += label(324, wallY + 5, '✕  Kinder kennen keinen Service', { size: 13, weight: 600, fill: ERROR, anchor: 'middle' });
  body += rect(514, wallY - 13, 256, 26, { fill: '#ffffff', stroke: ERROR, radius: 13, strokeWidth: 1.5 });
  body += label(642, wallY + 5, '✕  und keinen Server', { size: 13, weight: 600, fill: ERROR, anchor: 'middle' });

  // Kinder
  const children = [
    {
      x: 24,
      title: 'ShowList',
      later: false,
      input: complete ? 'shows · selectedId · isChanging' : 'shows',
      output: complete ? 'choose · rename · remove' : '(kommt in AB 04 und AB 05)',
      outputMuted: !complete,
    },
    {
      x: 344,
      title: 'ShowForm',
      later,
      input: 'shows · isSaving · error · created',
      output: 'create',
    },
    {
      x: 664,
      title: 'ShowDetail',
      later,
      input: 'show · details · isLoading · error',
      output: 'retry',
    },
  ];
  for (const child of children) {
    const w = 272;
    const centre = child.x + w / 2;
    if (child.later) {
      body += box(child.x, childY, w, childH, child.title, [{ text: child.title === 'ShowForm' ? 'folgt in AB 03' : 'folgt in AB 05' }], { later: true });
      body += down(centre - 26, mainY + mainH, childY, { stroke: LINE, dash: true }) + up(centre + 26, childY, mainY + mainH, { stroke: LINE, dash: true });
    } else {
      body += rect(child.x, childY, w, childH, { stroke: INK, strokeWidth: 2 });
      body += label(centre, childY + 26, child.title, { size: 16, weight: 700, anchor: 'middle' });
      body += label(child.x + 14, childY + 56, '▼ braucht:', { size: 12, weight: 700, fill: INK });
      body += label(child.x + 14, childY + 74, child.input, { size: 13 });
      body += label(child.x + 14, childY + 98, '▲ meldet:', { size: 12, weight: 700, fill: child.outputMuted ? MUTED : OUT });
      body += label(child.x + 76, childY + 98, child.output, { size: 13, fill: child.outputMuted ? MUTED : INK });
      body += down(centre - 26, mainY + mainH, childY, { stroke: INK }) + up(centre + 26, childY, mainY + mainH, { stroke: OUT });
    }
  }
  // Legende
  const legendY = childY + childH + 24;
  body += rect(24, legendY, 912, 40, { fill: FILL, stroke: LINE });
  body += down(60, legendY + 8, legendY + 32, { stroke: INK });
  body += label(80, legendY + 25, 'Eingang (input): was das Kind braucht', { size: 13 });
  body += up(420, legendY + 32, legendY + 8, { stroke: OUT });
  body += label(440, legendY + 25, 'Ausgang (output): was das Kind meldet', { size: 13 });
  const height = legendY + 40 + 20;
  return { width, height, body };
}

function write(name, { complete }, title) {
  const { width, height, body } = picture({ complete });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">` +
    `<rect width="${width}" height="${height}" fill="#ffffff"/>${body}</svg>\n`;
  writeFileSync(join(target, name), svg);
}

write(
  '06-hauptansicht-und-kinder.svg',
  { complete: false },
  'Die Hauptansicht holt Daten aus den Services und gibt sie nach unten an ihre Kinder. ShowList ist da, ShowForm und ShowDetail folgen später und sind gestrichelt. Die Kinder kennen keinen Service',
);
write(
  '07-hauptansicht-und-kinder-komplett.svg',
  { complete: true },
  'Die Hauptansicht mit allen Kindern: ShowList, ShowForm und ShowDetail. Pfeile nach unten sind Eingänge, Pfeile nach oben Ausgänge. Die Kinder kennen weder Service noch Server',
);
console.log('Bilder geschrieben nach', target);
