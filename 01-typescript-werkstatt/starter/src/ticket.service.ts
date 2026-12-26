// AB 02 – Tickets halten und auswerten (B1 bis B5)
// AB 03 – Tickets hinzufügen und ändern (C2)
import type { Status, Ticket } from './ticket';

/** Hält die Tickets, wertet sie aus und ändert sie. */
export class TicketService {
  private tickets: readonly Ticket[];

  constructor(tickets: readonly Ticket[] = []) {
    this.tickets = tickets;
  }

  /** Alle Tickets. */
  all(): readonly Ticket[] {
    throw new Error('TODO B1: all');
  }

  /** Alle Tickets mit dem Status `offen`. */
  open(): Ticket[] {
    throw new Error('TODO B2: open');
  }

  /** Nur die Titel, in derselben Reihenfolge. */
  titles(): string[] {
    throw new Error('TODO B3: titles');
  }

  /** Das Ticket mit der Nummer `id`. Gibt es keins, ist das Ergebnis `undefined`. */
  find(id: number): Ticket | undefined {
    throw new Error('TODO B4: find');
  }

  /** Alle Tickets, die dringendsten zuerst (Priorität 1 vor 2 vor 3), bei Gleichstand das kleinere `id` zuerst. */
  sortedByPriority(): Ticket[] {
    throw new Error('TODO B5: sortedByPriority');
  }

  /** Fügt ein Ticket am Ende hinzu. */
  add(ticket: Ticket): void {
    throw new Error('TODO C2: add');
  }

  /** Setzt den Stand des Tickets `id`. Gibt es die Nummer nicht, geschieht nichts. */
  setStatus(id: number, status: Status): void {
    throw new Error('TODO C2: setStatus');
  }
}
