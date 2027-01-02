import type { Ticket, TicketChanges } from "../../domain/entities/ticket";
import type { TicketRepository } from "../../domain/repositories/ticket.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateTicket(tickets: TicketRepository) {
  return (ticket: Ticket, data: TicketChanges) =>
    saveChanges<TicketChanges>(ticket, data, (id, changes) => tickets.update(id, changes));
}
