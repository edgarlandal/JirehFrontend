import type { AppointmentStatus } from "../../domain/entities/appointment";
import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";

export function buildUpdateAppointmentStatus(appointments: AppointmentRepository) {
  return (id: string, status: AppointmentStatus) => appointments.updateStatus(id, status);
}
