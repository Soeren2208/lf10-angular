import type { Status, Ticket } from './ticket';

/** Hält die Tickets, wertet sie aus und ändert sie. */
export class TicketService {
  constructor(private tickets: readonly Ticket[] = []) {}

  /** Alle Tickets. */
  all(): readonly Ticket[] {
    return this.tickets;
  }

  /** Alle Tickets mit dem Status `offen`. */
  open(): Ticket[] {
    return this.tickets.filter((ticket) => ticket.status === 'offen');
  }

  /** Nur die Titel, in derselben Reihenfolge. */
  titles(): string[] {
    return this.tickets.map((ticket) => ticket.title);
  }

  /** Das Ticket mit der Nummer `id`. Gibt es keins, ist das Ergebnis `undefined`. */
  find(id: number): Ticket | undefined {
    return this.tickets.find((ticket) => ticket.id === id);
  }

  /** Alle Tickets, die dringendsten zuerst (Priorität 1 vor 2 vor 3), bei Gleichstand das kleinere `id` zuerst. */
  sortedByPriority(): Ticket[] {
    return [...this.tickets].sort((a, b) => a.priority - b.priority || a.id - b.id);
  }

  /** Fügt ein Ticket am Ende hinzu. */
  add(ticket: Ticket): void {
    this.tickets = [...this.tickets, ticket];
  }

  /** Setzt den Stand des Tickets `id`. Gibt es die Nummer nicht, geschieht nichts. */
  setStatus(id: number, status: Status): void {
    this.tickets = this.tickets.map((ticket) => (ticket.id === id ? ticket.withStatus(status) : ticket));
  }
}
