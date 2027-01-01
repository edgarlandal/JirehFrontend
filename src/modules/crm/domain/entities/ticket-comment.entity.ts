import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";

export interface TicketCommentProps {
  id: string;
  ticketId: string;
  authorUserId: string;
  body: string;
  isInternal: boolean;
}

export class TicketComment extends Entity {
  private constructor(readonly props: TicketCommentProps) { super(Id.create(props.id)); }

  static create(input: TicketCommentProps) {
    const body = input.body.trim();
    if (!input.ticketId.trim() || !input.authorUserId.trim() || !body) {
      return Result.fail<Error>(new Error("Ticket, author, and comment body are required."));
    }
    return Result.ok(new TicketComment({ ...input, body }));
  }
}
