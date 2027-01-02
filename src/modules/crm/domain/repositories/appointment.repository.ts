import type { Appointment, AppointmentChanges, AppointmentInput } from "../entities/appointment";
import type { ExpectedVersion, Page } from "../entities/record";

export interface AppointmentRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Appointment>>;
  create(data: AppointmentInput): Promise<Appointment>;
  update(id: string, data: AppointmentChanges & ExpectedVersion): Promise<Appointment>;
}
