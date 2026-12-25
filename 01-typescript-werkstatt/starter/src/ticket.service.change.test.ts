// Tests zu AB 03 – Tickets hinzufügen und ändern
import { describe, expect, it } from 'vitest';
import { sampleTickets } from './sample-data';
import { Ticket } from './ticket';
import { TicketService } from './ticket.service';

const newTicket = new Ticket(9, 'Beamer startet nicht', 'offen', 2, '2026-11-10');

describe('C1 Ticket: withStatus', () => {
  it('liefert ein Ticket mit dem neuen Stand und sonst denselben Angaben', () => {
    const before = new Ticket(4, 'Postfach voll', 'offen', 1, '2026-11-04', 'Jonas Beck');
    expect(before.withStatus('erledigt')).toEqual(new Ticket(4, 'Postfach voll', 'erledigt', 1, '2026-11-04', 'Jonas Beck'));
  });

  it('lässt das ursprüngliche Ticket unverändert', () => {
    const before = new Ticket(4, 'Postfach voll', 'offen', 1, '2026-11-04', 'Jonas Beck');
    const after = before.withStatus('erledigt');
    expect(after).not.toBe(before);
    expect(before.status).toBe('offen');
  });
});

describe('C2 TicketService: Tickets ändern', () => {
  it('add hängt ein Ticket an, ohne die Liste von vorher zu verändern', () => {
    const service = new TicketService(sampleTickets);
    const before = service.all();
    service.add(newTicket);
    expect(service.all()).toHaveLength(9);
    expect(service.all().at(-1)).toBe(newTicket);
    expect(before).toHaveLength(8);
    expect(service.all()).not.toBe(before);
  });

  it('setStatus ändert den Stand des Tickets', () => {
    const service = new TicketService(sampleTickets);
    service.setStatus(3, 'erledigt');
    expect(service.find(3)?.status).toBe('erledigt');
  });

  it('setStatus liefert eine neue Liste, die anderen Tickets bleiben dieselben Objekte', () => {
    const service = new TicketService(sampleTickets);
    const before = service.all();
    service.setStatus(3, 'erledigt');
    expect(service.all()).not.toBe(before);
    expect(before[2].status).toBe('offen');
    expect(service.find(4)).toBe(before[3]);
  });

  it('setStatus ändert bei einer unbekannten Nummer nichts', () => {
    const service = new TicketService(sampleTickets);
    service.setStatus(99, 'erledigt');
    expect(service.all()).toEqual(sampleTickets);
  });
});
