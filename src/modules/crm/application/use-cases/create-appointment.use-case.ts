import type { AppointmentInput } from "../../domain/entities/appointment";
import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";

export function buildCreateAppointment(appointments: AppointmentRepository) {
  return (data: AppointmentInput) => appointments.create(data);
}
