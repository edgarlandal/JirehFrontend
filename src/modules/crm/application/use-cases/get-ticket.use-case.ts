import type { TicketRepository } from "../../domain/repositories/ticket.repository";

export function buildGetTicket(tickets: TicketRepository) {
  return (id: string, signal?: AbortSignal) => tickets.get(id, signal);
}
