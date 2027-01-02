import type { RecordDates } from "./record";

export type Channel = "CALL" | "EMAIL" | "WHATSAPP" | "MEETING" | "NOTE";
export interface InteractionInput {
  customer_id: string;
  contact_id: string | null;
  channel: Channel;
  summary: string;
  occurred_at: string;
}
/** An interaction never moves to another customer. */
export type InteractionChanges = Partial<Omit<InteractionInput, "customer_id">>;
export interface Interaction extends RecordDates, InteractionInput {
  created_by_id: string;
  customer_name: string;
  contact_name: string | null;
  created_by_name: string;
}
