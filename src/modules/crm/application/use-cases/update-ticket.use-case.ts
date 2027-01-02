import type { Ticket, TicketChanges } from "../../domain/entities/ticket";
import type { TicketRepository } from "../../domain/repositories/ticket.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateTicket(tickets: TicketRepository) {
  return async (ticket: Ticket, data: TicketChanges) => {
    const changes = changedFields<TicketChanges>(ticket, data);
    if (Object.keys(changes).length > 0) await tickets.update(ticket.id, changes);
  };
}
