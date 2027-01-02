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
  meeting_url: string | null;
}
/** An appointment never moves to another customer. */
export type AppointmentChanges = Partial<
  Omit<AppointmentInput, "customer_id"> & { status: AppointmentStatus }
>;
export interface Appointment extends RecordDates, AppointmentInput {
  status: AppointmentStatus;
  created_by_id: string;
  customer_name: string;
  contact_name: string | null;
  assigned_to_name: string;
  created_by_name: string;
}

// Both rules mirror the API, which still validates each appointment.
export function endsAfterStart(startsAt: string, endsAt: string) {
  return new Date(endsAt) > new Date(startsAt);
}

/** Any other scheme, such as `javascript:`, could run code when opened. */
export function isWebUrl(url: string) {
  return /^https?:\/\//i.test(url);
}
