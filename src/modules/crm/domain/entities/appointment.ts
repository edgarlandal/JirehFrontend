import type { RecordDates } from "./record";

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
