import type { RecordDates } from "./record";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";
export type Priority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
export interface TicketInput {
  customer_id: string;
  contact_id: string | null;
  service_id: string | null;
  subject: string;
  description: string;
  priority: Priority;
  assigned_to_id: string | null;
}
/** A ticket never moves to another customer. */
export type TicketChanges = Partial<
  Omit<TicketInput, "customer_id"> & { status: TicketStatus }
>;
export interface Ticket extends RecordDates, TicketInput {
  status: TicketStatus;
  created_by_id: string;
  resolved_at: string | null;
  closed_at: string | null;
  customer_name: string;
  contact_name: string | null;
  service_name: string | null;
  assigned_to_name: string | null;
  created_by_name: string;
}

// Mirrors the backend's allowed transitions; the API still validates each change.
export const ticketTransitions: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED"],
  IN_PROGRESS: ["WAITING_CUSTOMER", "RESOLVED"],
  WAITING_CUSTOMER: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: ["OPEN"],
};
