import type { TicketCommentRepository } from "../../domain/repositories/ticket-comment.repository";

/** Every comment written in this app is internal to the team. */
export function buildAddTicketComment(comments: TicketCommentRepository) {
  return (ticketId: string, body: string) => comments.create({ ticket_id: ticketId, body, is_internal: true });
}
