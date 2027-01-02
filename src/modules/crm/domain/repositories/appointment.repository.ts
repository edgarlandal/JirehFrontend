import type { Appointment, AppointmentChanges, AppointmentInput } from "../entities/appointment";
import type { Page } from "@/shared/domain/page";
import type { ExpectedVersion } from "../entities/record";

export interface AppointmentRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Appointment>>;
  create(data: AppointmentInput): Promise<Appointment>;
  update(id: string, data: AppointmentChanges & ExpectedVersion): Promise<Appointment>;
}
