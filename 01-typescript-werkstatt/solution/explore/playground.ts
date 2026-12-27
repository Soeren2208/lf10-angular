import { sampleTickets } from '../src/sample-data';
import { TicketService } from '../src/ticket.service';

const service = new TicketService(sampleTickets);

console.log(service.titles());
console.log('Ticket 4:', service.find(4));
console.log(service.open().map((ticket) => ticket.title));
