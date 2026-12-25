// AB 01 – Ein Ticket beschreiben
//
// Vorerst steht hier überall `any`. Das heißt: Der Compiler prüft nichts.
// In AB 01 beschreibst du die Felder mit echten Typen und schreibst den Konstruktor (A1),
// legst die erlaubten Werte fest (A2) und schreibst die ersten drei Methoden (A3, A4, A5).

export type Status = any; // TODO A2
export type Priority = any; // TODO A2

export class Ticket {
  // TODO A1: Ersetze die sechs Felder und den Konstruktor durch die Kurzform aus dem Arbeitsblatt.
  id: any;
  title: any;
  status: any;
  priority: any;
  createdAt: any;
  assignee: any;

  constructor(...values: any[]) {}

  /** Eine Zeile Text für die Anzeige, zum Beispiel: `#3 Drucker defekt [offen]`. */
  describe(): string {
    throw new Error('TODO A3: describe');
  }

  /** Dringend ist ein Ticket mit hoher Priorität, das noch nicht erledigt ist. */
  isUrgent(): boolean {
    throw new Error('TODO A4: isUrgent');
  }

  /** Name der bearbeitenden Person oder `nicht zugewiesen`, wenn es keine gibt. */
  assigneeName(): string {
    throw new Error('TODO A5: assigneeName');
  }

  /** Ein neues Ticket mit denselben Angaben, nur mit dem Stand `status`. */
  withStatus(status: Status): Ticket {
    throw new Error('TODO C1: withStatus');
  }
}
