import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";

export function buildListAppointments(appointments: AppointmentRepository) {
  return (query: string, signal?: AbortSignal) => appointments.list(query, signal);
}
