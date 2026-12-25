import { Component, computed, input, output } from '@angular/core';
import type { Status, Ticket } from '../ticket';
import { PRIORITY_LABEL } from '../ticket-labels';

@Component({
  imports: [],
  selector: 'app-ticket-card',
  styleUrl: './ticket-card.css',
  templateUrl: './ticket-card.html',
})
export class TicketCard {
  readonly ticket = input.required<Ticket>();
  readonly statusChange = output<Status>();

  protected readonly priorityText = computed(() => PRIORITY_LABEL[this.ticket().priority]);
}
