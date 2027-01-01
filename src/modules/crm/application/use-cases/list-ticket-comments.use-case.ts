import type { TicketCommentRepository } from "../../domain/repositories/ticket-comment.repository";

export function buildListTicketComments(comments: TicketCommentRepository) {
  return (ticketId: string, offset: number, signal?: AbortSignal) => comments.list(ticketId, offset, signal);
}
