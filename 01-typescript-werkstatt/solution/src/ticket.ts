/** Die erlaubten Bearbeitungsstände eines Tickets. */
export type Status = 'offen' | 'in Arbeit' | 'erledigt';

/** 1 = hoch, 2 = mittel, 3 = niedrig. */
export type Priority = 1 | 2 | 3;

/** Ein Support-Ticket. Seine Felder ändern sich nie: Für einen neuen Stand entsteht ein neues Ticket. */
export class Ticket {
  constructor(
    readonly id: number,
    readonly title: string,
    readonly status: Status,
    readonly priority: Priority,
    readonly createdAt: string,
    readonly assignee?: string,
  ) {}

  /** Eine Zeile Text für die Anzeige, zum Beispiel: `#3 Drucker defekt [offen]`. */
  describe(): string {
    return `#${this.id} ${this.title} [${this.status}]`;
  }

  /** Dringend ist ein Ticket mit hoher Priorität, das noch nicht erledigt ist. */
  isUrgent(): boolean {
    return this.priority === 1 && this.status !== 'erledigt';
  }

  /** Name der bearbeitenden Person oder `nicht zugewiesen`, wenn es keine gibt. */
  assigneeName(): string {
    return this.assignee ?? 'nicht zugewiesen';
  }

  /** Ein neues Ticket mit denselben Angaben, nur mit dem Stand `status`. */
  withStatus(status: Status): Ticket {
    return new Ticket(this.id, this.title, status, this.priority, this.createdAt, this.assignee);
  }
}
