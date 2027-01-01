import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";

export function buildListAppointments(appointments: AppointmentRepository) {
  return (customerId: string, offset: number, signal?: AbortSignal) => appointments.list(customerId, offset, signal);
}
