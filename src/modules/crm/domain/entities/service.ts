import type { RecordDates } from "./record";

export interface ServiceInput {
  name: string;
  category: string | null;
  description: string | null;
}
export interface Service extends RecordDates, ServiceInput {
  is_active: boolean;
}
export type ServiceChanges = Partial<ServiceInput & { is_active: boolean }>;
