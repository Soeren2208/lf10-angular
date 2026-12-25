import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Status, Ticket } from '../ticket';
import { TicketService } from '../ticket.service';
import { TicketCard } from '../ticket-card/ticket-card';

@Component({
  imports: [TicketCard],
  selector: 'app-ticket-board',
  styleUrl: './ticket-board.css',
  templateUrl: './ticket-board.html',
})
export class TicketBoard {
  private readonly service = inject(TicketService);
  private readonly router = inject(Router);
  protected readonly urgentOnly = signal(false);

  /** Die Tickets eines Standes: alle oder nur die dringenden. */
  protected ticketsOf(status: Status): Ticket[] {
    const tickets = this.service.ticketsWithStatus(status);
    return this.urgentOnly() ? tickets.filter((ticket) => ticket.isUrgent()) : tickets;
  }

  protected toggleUrgent(): void {
    this.urgentOnly.update((value) => !value);
  }

  protected changeStatus(id: number, status: Status): void {
    this.service.setStatus(id, status);
  }

  protected openTicket(input: string): void {
    const number = input.trim();
    if (number !== '') {
      void this.router.navigate(['/tickets', number]);
    }
  }
}
