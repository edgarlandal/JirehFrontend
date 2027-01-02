import type { TicketRepository } from "../../domain/repositories/ticket.repository";

export function buildListTickets(tickets: TicketRepository) {
  return (query: string, signal?: AbortSignal) => tickets.list(query, signal);
}
