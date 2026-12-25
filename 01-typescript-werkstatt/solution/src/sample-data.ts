// Beispieldaten der Support-Abteilung. Sie sind vorgegeben und werden von den Tests benutzt.
// Reihenfolge der Angaben: Nummer, Titel, Status, Priorität, Datum der Meldung, Bearbeiter (darf fehlen)
import { Ticket } from './ticket';

export const sampleTickets: readonly Ticket[] = [
  new Ticket(1, 'VPN-Zugang für neue Mitarbeiterin einrichten', 'erledigt', 3, '2026-11-02', 'Jonas Beck'),
  new Ticket(2, 'Server im Rack 3 meldet Temperaturwarnung', 'in Arbeit', 1, '2026-11-03', 'Mara Voss'),
  new Ticket(3, 'Drucker im Büro 2 druckt nicht', 'offen', 2, '2026-11-03'),
  new Ticket(4, 'E-Mail-Postfach der Geschäftsführung läuft voll', 'offen', 1, '2026-11-04', 'Jonas Beck'),
  new Ticket(5, 'Monitor an Arbeitsplatz 14 flackert', 'offen', 3, '2026-11-05'),
  new Ticket(6, 'Passwort zurücksetzen (Buchhaltung)', 'erledigt', 1, '2026-11-05', 'Mara Voss'),
  new Ticket(7, 'Software-Lizenz läuft ab', 'in Arbeit', 2, '2026-11-06', 'Jonas Beck'),
  new Ticket(8, 'WLAN im Besprechungsraum instabil', 'offen', 2, '2026-11-09', 'Mara Voss'),
];
