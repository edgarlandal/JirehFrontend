import type { TicketComment, TicketCommentChanges, TicketCommentInput } from "../entities/ticket-comment";
import type { Page } from "@/shared/domain/page";
import type { ExpectedVersion } from "../entities/record";

export interface TicketCommentRepository {
  list(ticketId: string, offset: number, signal?: AbortSignal): Promise<Page<TicketComment>>;
  create(data: TicketCommentInput): Promise<TicketComment>;
  update(id: string, data: TicketCommentChanges & ExpectedVersion): Promise<TicketComment>;
}
