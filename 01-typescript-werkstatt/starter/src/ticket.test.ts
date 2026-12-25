// Tests zu AB 01 – Ein Ticket beschreiben
import { describe, expect, it } from 'vitest';
import { sampleTickets } from './sample-data';
import { Ticket } from './ticket';
import type { Priority, Status } from './ticket';

const ticketWith = (status: Status, priority: Priority) => new Ticket(7, 'Drucker defekt', status, priority, '2026-11-02');

describe('A1 Konstruktor', () => {
  it('legt alle sechs Angaben im Ticket ab', () => {
    const ticket = new Ticket(7, 'Drucker defekt', 'offen', 2, '2026-11-02', 'Mara Voss');
    expect(ticket.id).toBe(7);
    expect(ticket.title).toBe('Drucker defekt');
    expect(ticket.status).toBe('offen');
    expect(ticket.priority).toBe(2);
    expect(ticket.createdAt).toBe('2026-11-02');
    expect(ticket.assignee).toBe('Mara Voss');
  });
});

describe('A3 describe', () => {
  it('beschreibt ein Ticket als "#<id> <title> [<status>]"', () => {
    expect(ticketWith('offen', 2).describe()).toBe('#7 Drucker defekt [offen]');
  });

  it('nimmt Titel und Status des eigenen Tickets', () => {
    expect(sampleTickets[1].describe()).toBe('#2 Server im Rack 3 meldet Temperaturwarnung [in Arbeit]');
  });
});

describe('A4 isUrgent', () => {
  it('ein offenes Ticket mit Priorität 1 ist dringend', () => {
    expect(ticketWith('offen', 1).isUrgent()).toBe(true);
  });

  it('ein Ticket in Arbeit mit Priorität 1 ist dringend', () => {
    expect(ticketWith('in Arbeit', 1).isUrgent()).toBe(true);
  });

  it('ein erledigtes Ticket ist nie dringend', () => {
    expect(ticketWith('erledigt', 1).isUrgent()).toBe(false);
  });

  it('ein Ticket mit Priorität 2 oder 3 ist nicht dringend', () => {
    expect(ticketWith('offen', 2).isUrgent()).toBe(false);
    expect(ticketWith('offen', 3).isUrgent()).toBe(false);
  });
});

describe('A5 assigneeName', () => {
  it('liefert den Namen der bearbeitenden Person', () => {
    expect(new Ticket(7, 'Drucker defekt', 'offen', 2, '2026-11-02', 'Mara Voss').assigneeName()).toBe('Mara Voss');
  });

  it('liefert "nicht zugewiesen", wenn es keine Person gibt', () => {
    expect(new Ticket(7, 'Drucker defekt', 'offen', 2, '2026-11-02').assigneeName()).toBe('nicht zugewiesen');
  });

  it('ein leerer Name ist ein Name und wird nicht ersetzt', () => {
    expect(new Ticket(7, 'Drucker defekt', 'offen', 2, '2026-11-02', '').assigneeName()).toBe('');
  });
});
