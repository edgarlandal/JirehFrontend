import type { Ticket, TicketChanges, TicketInput } from "../entities/ticket";
import type { Page } from "@/shared/domain/page";
import type { ExpectedVersion } from "../entities/record";

export interface TicketRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Ticket>>;
  get(id: string, signal?: AbortSignal): Promise<Ticket>;
  create(data: TicketInput): Promise<Ticket>;
  update(id: string, data: TicketChanges & ExpectedVersion): Promise<Ticket>;
}
