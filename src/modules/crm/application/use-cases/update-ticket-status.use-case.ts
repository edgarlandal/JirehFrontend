import type { TicketStatus } from "../../domain/entities/ticket";
import type { TicketRepository } from "../../domain/repositories/ticket.repository";

export function buildUpdateTicketStatus(tickets: TicketRepository) {
  return (id: string, status: TicketStatus) => tickets.updateStatus(id, status);
}
