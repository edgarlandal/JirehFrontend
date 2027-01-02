import type { TicketCommentInput } from "../../domain/entities/ticket-comment";
import type { TicketCommentRepository } from "../../domain/repositories/ticket-comment.repository";

export function buildAddTicketComment(comments: TicketCommentRepository) {
  return (data: TicketCommentInput) => comments.create(data);
}
