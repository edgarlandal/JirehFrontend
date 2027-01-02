import type { RecordDates } from "./record";

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELED";
export interface AppointmentInput {
  customer_id: string;
  contact_id: string | null;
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
  meeting_url: string | null;
  customer_name: string;
  contact_name: string | null;
  assigned_to_name: string;
  created_by_name: string;
}
