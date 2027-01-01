import { request } from "@/lib/api/client";
import type { Appointment } from "../domain/entities/appointment";
import type { Page } from "../domain/entities/record";
import type { AppointmentRepository } from "../domain/repositories/appointment.repository";

const base = "/api/crm/appointments";

export const httpAppointmentRepository: AppointmentRepository = {
  list: (customerId, offset, signal) =>
    request<Page<Appointment>>(
      `${base}?customer_id=${customerId}&limit=20&offset=${offset}`,
      { signal },
    ),
  create: (data) =>
    request<Appointment>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStatus: (id, status) =>
    request<Appointment>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
