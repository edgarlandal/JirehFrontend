import type { RecordDates } from "./record";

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
  assigned_to_name: string | null;
}
