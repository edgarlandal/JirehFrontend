import type { RecordDates } from "./record";

export interface ContactDetails {
  firstname: string;
  lastname: string | null;
  position: string | null;
  email: string | null;
  phone: string | null;
}
export interface ContactInput extends ContactDetails {
  customer_id: string;
}
export interface Contact extends RecordDates, ContactInput {
  is_active: boolean;
  customer_name: string;
}
/** A contact never moves to another customer. */
export type ContactChanges = Partial<ContactDetails & { is_active: boolean }>;
