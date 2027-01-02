import type { TicketComment, TicketCommentChanges } from "../../domain/entities/ticket-comment";
import type { TicketCommentRepository } from "../../domain/repositories/ticket-comment.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateTicketComment(comments: TicketCommentRepository) {
  return (comment: TicketComment, data: TicketCommentChanges) =>
    saveChanges<TicketCommentChanges>(comment, data, (id, changes) => comments.update(id, changes));
}
