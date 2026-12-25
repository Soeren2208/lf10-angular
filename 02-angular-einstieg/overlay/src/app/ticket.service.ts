import { computed, Service, signal } from '@angular/core';
import { sampleTickets } from './sample-data';
import type { Status, Ticket } from './ticket';

/** Hält die Tickets, wertet sie aus und ändert sie. */
@Service()
export class TicketService {
  private readonly tickets = signal<readonly Ticket[]>(sampleTickets);

  /** Alle Tickets, die dringendsten zuerst (Priorität 1 vor 2 vor 3), bei Gleichstand das kleinere `id` zuerst. */
  readonly sortedByPriority = computed(() => [...this.tickets()].sort((a, b) => a.priority - b.priority || a.id - b.id));

  /** Alle Tickets. */
  all(): readonly Ticket[] {
    return this.tickets();
  }

  /** Alle Tickets mit dem Stand `status`, die dringendsten zuerst. */
  ticketsWithStatus(status: Status): Ticket[] {
    return this.sortedByPriority().filter((ticket) => ticket.status === status);
  }

  /** Das Ticket mit der Nummer `id`. Gibt es keins, ist das Ergebnis `undefined`. */
  find(id: number): Ticket | undefined {
    return this.tickets().find((ticket) => ticket.id === id);
  }

  /** Fügt ein Ticket am Ende hinzu. */
  add(ticket: Ticket): void {
    this.tickets.update((tickets) => [...tickets, ticket]);
  }

  /** Setzt den Stand des Tickets `id`. Gibt es die Nummer nicht, geschieht nichts. */
  setStatus(id: number, status: Status): void {
    this.tickets.update((tickets) => tickets.map((ticket) => (ticket.id === id ? ticket.withStatus(status) : ticket)));
  }
}
