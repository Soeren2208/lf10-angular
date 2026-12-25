// Tests zu AB 02 – Tickets halten und auswerten
import { describe, expect, it } from 'vitest';
import { sampleTickets } from './sample-data';
import { deepFreeze } from './test-helpers';
import { TicketService } from './ticket.service';

describe('B1 TicketService: Tickets halten', () => {
  it('ist ohne Angabe leer', () => {
    expect(new TicketService().all()).toEqual([]);
  });

  it('enthält die Tickets, mit denen er erzeugt wurde', () => {
    expect(new TicketService(sampleTickets).all()).toEqual(sampleTickets);
  });
});

describe('B2 open', () => {
  it('liefert nur Tickets mit dem Status "offen"', () => {
    expect(new TicketService(sampleTickets).open().map((t) => t.id)).toEqual([3, 4, 5, 8]);
  });

  it('liefert ohne Tickets eine leere Liste', () => {
    expect(new TicketService().open()).toEqual([]);
  });
});

describe('B3 titles', () => {
  it('liefert die Titel in der Reihenfolge der Tickets', () => {
    expect(new TicketService(sampleTickets.slice(0, 3)).titles()).toEqual([
      'VPN-Zugang für neue Mitarbeiterin einrichten',
      'Server im Rack 3 meldet Temperaturwarnung',
      'Drucker im Büro 2 druckt nicht',
    ]);
  });
});

describe('B4 find', () => {
  it('findet das Ticket mit der gesuchten Nummer', () => {
    expect(new TicketService(sampleTickets).find(4)?.title).toBe('E-Mail-Postfach der Geschäftsführung läuft voll');
  });

  it('liefert undefined, wenn es die Nummer nicht gibt', () => {
    expect(new TicketService(sampleTickets).find(99)).toBeUndefined();
  });
});

describe('B5 sortedByPriority', () => {
  it('sortiert die dringendsten zuerst, bei Gleichstand nach Nummer', () => {
    expect(new TicketService(sampleTickets).sortedByPriority().map((t) => t.id)).toEqual([2, 4, 6, 3, 7, 8, 1, 5]);
  });

  it('lässt die Liste des Service unverändert', () => {
    // Die Liste ist eingefroren: Wer sie umordnet, bekommt einen Fehler.
    const service = new TicketService(deepFreeze([...sampleTickets]));
    expect(() => service.sortedByPriority()).not.toThrow();
    expect(service.all().map((t) => t.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
