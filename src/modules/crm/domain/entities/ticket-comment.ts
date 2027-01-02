import type { RecordDates } from "./record";

export interface TicketCommentInput {
  ticket_id: string;
  body: string;
  is_internal: boolean;
}
/** A comment never moves to another ticket. */
export type TicketCommentChanges = Partial<Omit<TicketCommentInput, "ticket_id">>;
export interface TicketComment extends RecordDates, TicketCommentInput {
  author_user_id: string;
  author_name: string;
}

/** The API sets both dates on creation, but they may differ by microseconds. */
export function wasEdited({ created_at, updated_at }: Pick<RecordDates, "created_at" | "updated_at">) {
  return Date.parse(updated_at) - Date.parse(created_at) > 1000;
}
