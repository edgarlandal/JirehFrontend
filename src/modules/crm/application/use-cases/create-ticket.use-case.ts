import type { TicketInput } from "../../domain/entities/ticket";
import type { TicketRepository } from "../../domain/repositories/ticket.repository";

export function buildCreateTicket(tickets: TicketRepository) {
  return (data: TicketInput) => tickets.create(data);
}
