import type { Ticket, TicketInput, TicketStatus } from "../entities/ticket";
import type { Page } from "../entities/record";

export interface TicketRepository {
  list(customerId: string, offset: number, signal?: AbortSignal): Promise<Page<Ticket>>;
  get(id: string, signal?: AbortSignal): Promise<Ticket>;
  create(data: TicketInput): Promise<Ticket>;
  updateStatus(id: string, status: TicketStatus): Promise<Ticket>;
}
