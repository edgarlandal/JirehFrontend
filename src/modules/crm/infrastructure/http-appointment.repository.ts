import { request } from "@/lib/api/client";
import type { Appointment } from "../domain/entities/appointment";
import type { Page } from "../domain/entities/record";
import type { AppointmentRepository } from "../domain/repositories/appointment.repository";

const base = "/api/crm/appointments";

export const httpAppointmentRepository: AppointmentRepository = {
  list: (query, signal) =>
    request<Page<Appointment>>(`${base}?${query}`, { signal }),
  create: (data) =>
    request<Appointment>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Appointment>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
