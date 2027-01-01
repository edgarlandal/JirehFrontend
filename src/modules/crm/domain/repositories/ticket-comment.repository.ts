import type { TicketComment, TicketCommentInput } from "../entities/ticket-comment";
import type { Page } from "../entities/record";

export interface TicketCommentRepository {
  list(ticketId: string, offset: number, signal?: AbortSignal): Promise<Page<TicketComment>>;
  create(data: TicketCommentInput): Promise<TicketComment>;
}
