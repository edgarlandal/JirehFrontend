import type { TicketRepository } from "../../domain/repositories/ticket.repository";

export function buildListTickets(tickets: TicketRepository) {
  return (customerId: string, offset: number, signal?: AbortSignal) => tickets.list(customerId, offset, signal);
}
