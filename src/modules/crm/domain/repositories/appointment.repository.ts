import type { Appointment, AppointmentInput, AppointmentStatus } from "../entities/appointment";
import type { Page } from "../entities/record";

export interface AppointmentRepository {
  list(customerId: string, offset: number, signal?: AbortSignal): Promise<Page<Appointment>>;
  create(data: AppointmentInput): Promise<Appointment>;
  updateStatus(id: string, status: AppointmentStatus): Promise<Appointment>;
}
