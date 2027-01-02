import type { Appointment, AppointmentChanges } from "../../domain/entities/appointment";
import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateAppointment(appointments: AppointmentRepository) {
  return (appointment: Appointment, data: AppointmentChanges) =>
    saveChanges<AppointmentChanges>(appointment, data, (id, changes) => appointments.update(id, changes));
}
