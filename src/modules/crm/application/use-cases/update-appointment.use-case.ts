import type { Appointment, AppointmentChanges } from "../../domain/entities/appointment";
import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateAppointment(appointments: AppointmentRepository) {
  return async (appointment: Appointment, data: AppointmentChanges) => {
    const changes = changedFields<AppointmentChanges>(appointment, data);
    if (Object.keys(changes).length > 0) await appointments.update(appointment.id, changes);
  };
}
