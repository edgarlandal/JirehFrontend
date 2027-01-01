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
  subject: string;
  description: string;
  priority: Priority;
  assigned_to_id: string | null;
}
export interface Ticket extends RecordDates, TicketInput {
  status: TicketStatus;
  created_by_id: string;
}

// Mirrors the backend's allowed transitions; the API still validates each change.
export const ticketTransitions: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED"],
  IN_PROGRESS: ["WAITING_CUSTOMER", "RESOLVED"],
  WAITING_CUSTOMER: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: ["OPEN"],
};
