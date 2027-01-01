export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
export interface User {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: "admin" | "user";
  is_active: boolean;
}
export interface RecordDates {
  id: string;
  created_at: string;
  updated_at: string;
}
export type CustomerStatus = "PROSPECT" | "ACTIVE" | "INACTIVE";
export interface CustomerInput {
  name: string;
  customer_type: "PERSON" | "COMPANY";
  status: CustomerStatus;
  tax_id: string | null;
  notes: string | null;
  assigned_to_id?: string | null;
}
export interface Customer extends RecordDates, CustomerInput {
  assigned_to_id: string | null;
  created_by_id: string;
}
export type Channel = "CALL" | "EMAIL" | "WHATSAPP" | "MEETING" | "NOTE";
export interface InteractionInput {
  customer_id: string;
  channel: Channel;
  summary: string;
  occurred_at: string;
}
export interface Interaction extends RecordDates, InteractionInput {
  created_by_id: string;
}
export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELED";
export interface AppointmentInput {
  customer_id: string;
  assigned_to_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  location: string | null;
}
export interface Appointment extends RecordDates, AppointmentInput {
  status: AppointmentStatus;
  created_by_id: string;
}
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
export interface Comment extends RecordDates {
  ticket_id: string;
  author_user_id: string;
  body: string;
  is_internal: boolean;
}
