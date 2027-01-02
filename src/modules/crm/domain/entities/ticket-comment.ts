import type { RecordDates } from "./record";

export interface TicketCommentInput {
  ticket_id: string;
  body: string;
  is_internal: boolean;
}
export interface TicketComment extends RecordDates, TicketCommentInput {
  author_user_id: string;
  author_name: string;
}
