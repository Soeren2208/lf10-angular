// Typ-Prüfungen. Diese Datei wird nicht ausgeführt, nur vom Compiler gelesen: `npm run check`.
//
// Jede Zeile mit `@ts-expect-error` sagt: "Hier MUSS der Compiler einen Fehler melden."
// Sind deine Typen richtig, meldet der Compiler genau diese Fehler und ist zufrieden.
// Fehlt ein Fehler, steht dort "Unused '@ts-expect-error' directive". Dann sind deine Typen noch zu locker.
//
// Du musst in dieser Datei nichts ändern.
import { Ticket } from './ticket';
import type { Status } from './ticket';

// A1: ein gültiges Ticket – der Bearbeiter darf fehlen
const valid = new Ticket(1, 'Test', 'offen', 1, '2026-11-02');

// @ts-expect-error A2: Als Status ist nur "offen", "in Arbeit" oder "erledigt" erlaubt
const invalidStatus = new Ticket(1, 'Test', 'wartet', 1, '2026-11-02');

// @ts-expect-error A2: Als Priorität ist nur 1, 2 oder 3 erlaubt
const invalidPriority = new Ticket(1, 'Test', 'offen', 4, '2026-11-02');

// @ts-expect-error A2: Ein Status ist keine beliebige Zahl
const statusAsNumber: Status = 3;

// @ts-expect-error A1: Der Titel muss ein Text sein
const invalidTitle = new Ticket(1, 42, 'offen', 1, '2026-11-02');

// @ts-expect-error A1: Ohne Datum der Meldung ist es kein Ticket
const withoutDate = new Ticket(1, 'Test', 'offen', 1);

// @ts-expect-error A1: Erst kommt die Nummer, dann der Titel
const wrongOrder = new Ticket('Test', 1, 'offen', 1, '2026-11-02');

// @ts-expect-error A1: Die Nummer eines Tickets darf nachträglich nicht geändert werden (readonly)
valid.id = 2;

// @ts-expect-error A1: Auch der Titel darf nachträglich nicht geändert werden (readonly)
valid.title = 'Anders';

export { invalidStatus, invalidPriority, statusAsNumber, invalidTitle, withoutDate, wrongOrder };
