// Zeichnet die Wireframes für Tutorial 03 (TV-Serien) als SVG.
//   node build-wireframe.mjs   ->  website/static/img/tutorial-03/01-redaktionsliste.svg, 02-wenn-etwas-nicht-klappt.svg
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

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = (x, y, w, h, { fill = '#ffffff', stroke = LINE, dash = false, radius = 6, strokeWidth = 1.5 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
const text = (x, y, content, { size = 15, weight = 400, fill = INK, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${FONT}>${esc(content)}</text>`;
const button = (x, y, w, label, { primary = false, danger = false } = {}) =>
  rect(x, y, w, 30, { fill: primary ? INK : '#ffffff', stroke: danger ? ERROR : INK, radius: 5 }) +
  text(x + w / 2, y + 20, label, { size: 13, weight: 600, fill: primary ? '#ffffff' : danger ? ERROR : INK, anchor: 'middle' });
const input = (x, y, w, placeholder) => rect(x, y, w, 34, { radius: 4 }) + text(x + 10, y + 22, placeholder, { size: 13, fill: MUTED });
const lines = (x, y, w, count) =>
  Array.from({ length: count }, (_, i) => `<line x1="${x}" y1="${y + i * 16}" x2="${x + (i === count - 1 ? w * 0.6 : w)}" y2="${y + i * 16}" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>`).join('');
const label = (x, y, number, content) =>
  `<circle cx="${x}" cy="${y}" r="11" fill="${INK}"/>` + text(x, y + 5, String(number), { size: 12, weight: 700, fill: '#ffffff', anchor: 'middle' }) + text(x + 18, y + 5, content, { size: 13, fill: MUTED });

function svg(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">
<rect width="${width}" height="${height}" fill="#ffffff"/>
${body}
</svg>
`;
}

// ---------------------------------------------------------------------------------------------------
//  Bild 1: die Redaktionsliste
// ---------------------------------------------------------------------------------------------------
function listScreen() {
  const rows = [
    ['1', 'Vikings'],
    ['2', 'Friends'],
    ['3', 'Downton Abbey'],
    ['4', 'The Witcher'],
  ];
  let body = rect(20, 20, 1000, 600, { fill: '#ffffff', stroke: INK, radius: 10, strokeWidth: 2 });
  body += text(48, 64, 'TV-Serien', { size: 28, weight: 700 });

  // Liste
  body += rect(48, 90, 560, 250, { fill: FILL });
  body += text(68, 120, 'Id', { size: 14, weight: 700 }) + text(130, 120, 'Serientitel', { size: 14, weight: 700 });
  rows.forEach(([id, title], index) => {
    const y = 134 + index * 48;
    body += `<line x1="60" y1="${y}" x2="596" y2="${y}" stroke="${LINE}" stroke-width="1"/>`;
    body += text(68, y + 30, id, { size: 14 }) + text(130, y + 30, title, { size: 14 });
    body += button(430, y + 8, 82, 'Ändern') + button(520, y + 8, 76, 'Löschen', { danger: true });
  });

  // Formular
  body += rect(48, 360, 560, 160, { fill: '#ffffff' });
  body += text(68, 392, 'Serie hinzufügen', { size: 16, weight: 700 });
  body += text(68, 424, 'Titel', { size: 13, fill: MUTED });
  body += input(68, 432, 380, 'Hier den Titel der Serie eingeben');
  body += button(468, 434, 120, 'Anlegen', { primary: true });
  body += text(68, 500, 'Die Nummer vergibt der Server.', { size: 12, fill: MUTED });

  // Detail
  body += rect(640, 90, 350, 430, { fill: '#ffffff' });
  body += rect(790, 112, 120, 160, { fill: FILL, dash: true });
  body += `<line x1="790" y1="112" x2="910" y2="272" stroke="${LINE}"/><line x1="910" y1="112" x2="790" y2="272" stroke="${LINE}"/>`;
  body += text(800, 296, 'Bild von TVmaze', { size: 12, fill: MUTED });
  body += text(660, 326, 'Vikings', { size: 20, weight: 700 });
  body += lines(660, 350, 310, 6);
  body += text(660, 478, 'Zusammenfassung von TVmaze', { size: 12, fill: MUTED });

  // Erklärungen
  body += label(48, 580, 1, 'Liste vom Server');
  body += label(300, 580, 2, 'Formular: Serie anlegen');
  body += label(560, 580, 3, 'Ändern und Löschen in der Liste');
  body += label(820, 580, 4, 'Details (Klick auf einen Titel)');
  return svg(1040, 640, 'Wireframe der Redaktionsliste: links die Serienliste mit den Knöpfen Ändern und Löschen und das Formular zum Anlegen, rechts die Details mit Bild und Zusammenfassung', body);
}

// ---------------------------------------------------------------------------------------------------
//  Bild 2: wenn etwas nicht klappt (sechs Zustände)
// ---------------------------------------------------------------------------------------------------
function statesScreen() {
  const panels = [];
  const panel = (index, title, content) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 20 + col * 510;
    const y = 20 + row * 250;
    panels.push(rect(x, y, 490, 230, { fill: FILL }) + text(x + 16, y + 28, `${index + 1} ${title}`, { size: 15, weight: 700 }) + content(x, y));
  };

  panel(0, 'Die Liste lädt', (x, y) => `${rect(x + 16, y + 48, 458, 100, { fill: '#ffffff' })}<circle cx="${x + 245}" cy="${y + 98}" r="22" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="90 50"/>${text(x + 16, y + 180, 'Ein Spinner zeigt: Es passiert etwas.', { size: 13, fill: MUTED })}`);

  panel(1, 'Der Server antwortet nicht', (x, y) =>
    `${rect(x + 16, y + 48, 458, 56, { fill: ERROR_FILL, stroke: ERROR })}${text(x + 30, y + 82, 'Der Server ist nicht erreichbar. Läuft er?', { size: 14, fill: ERROR })}${button(x + 346, y + 62, 112, 'Erneut versuchen', { danger: true })}${text(x + 16, y + 150, 'Die Meldung sagt, was los ist und was man tun kann.', { size: 13, fill: MUTED })}${text(x + 16, y + 172, 'Ein Klick auf „Erneut versuchen“ lädt noch einmal.', { size: 13, fill: MUTED })}`);

  panel(2, 'Der Server lehnt ab', (x, y) =>
    `${text(x + 16, y + 62, 'Titel', { size: 13, fill: MUTED })}${rect(x + 16, y + 70, 340, 34, { stroke: ERROR })}${text(x + 26, y + 92, 'Vikings', { size: 13 })}${button(x + 370, y + 72, 100, 'Anlegen', { primary: true })}${text(x + 16, y + 126, 'Eine Serie mit diesem Titel gibt es schon.', { size: 13, fill: ERROR })}${text(x + 16, y + 168, 'Das meldet auch der Server, wenn eine Kollegin', { size: 13, fill: MUTED })}${text(x + 16, y + 188, 'die Serie gerade angelegt hat.', { size: 13, fill: MUTED })}`);

  panel(3, 'Die Serie gibt es bei TVmaze nicht', (x, y) =>
    `${rect(x + 16, y + 48, 458, 70, { fill: NOTE_FILL, stroke: '#d9a400' })}${text(x + 30, y + 78, 'Zu „xyzxyz“ gibt es keine Details.', { size: 14 })}${text(x + 30, y + 100, 'Vielleicht ist der Titel falsch geschrieben.', { size: 13, fill: MUTED })}${text(x + 16, y + 160, 'Das ist ein Hinweis, kein Absturz.', { size: 13, fill: MUTED })}`);

  panel(4, 'Ändern in der Liste', (x, y) =>
    `${rect(x + 16, y + 48, 458, 50, { fill: '#ffffff' })}${text(x + 28, y + 78, '2', { size: 14 })}${input(x + 60, y + 56, 250, 'Friends')}${button(x + 320, y + 58, 74, 'Speichern', { primary: true })}${button(x + 402, y + 58, 62, 'Abbruch')}${text(x + 16, y + 130, 'Das Feld zeigt den alten Titel. „Abbruch“ verwirft die Änderung.', { size: 13, fill: MUTED })}`);

  panel(5, 'Löschen mit Bestätigung', (x, y) =>
    `${rect(x + 16, y + 48, 458, 56, { fill: ERROR_FILL, stroke: ERROR })}${text(x + 28, y + 82, 'Serie „Friends“ wirklich löschen?', { size: 14, fill: ERROR })}${button(x + 300, y + 62, 90, 'Ja, löschen', { danger: true })}${button(x + 398, y + 62, 66, 'Nein')}${text(x + 16, y + 150, 'Erst die Bestätigung löscht. Ein Versehen kostet nichts.', { size: 13, fill: MUTED })}`);

  return svg(1040, 780, 'Wireframe der Zustände: Liste lädt, Server nicht erreichbar mit Knopf Erneut versuchen, Server lehnt ab, Serie bei TVmaze nicht gefunden, Titel ändern in der Liste und Löschen mit Bestätigung', panels.join('\n'));
}

writeFileSync(join(target, '01-redaktionsliste.svg'), listScreen());
writeFileSync(join(target, '02-wenn-etwas-nicht-klappt.svg'), statesScreen());
console.log('Wireframes geschrieben nach', target);
