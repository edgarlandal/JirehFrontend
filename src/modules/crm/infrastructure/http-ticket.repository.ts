import { request } from "@/lib/api/client";
import type { Ticket } from "../domain/entities/ticket";
import type { Page } from "../domain/entities/record";
import type { TicketRepository } from "../domain/repositories/ticket.repository";

const base = "/api/crm/tickets";

export const httpTicketRepository: TicketRepository = {
  list: (customerId, offset, signal) =>
    request<Page<Ticket>>(
      `${base}?customer_id=${customerId}&limit=20&offset=${offset}`,
      { signal },
    ),
  get: (id, signal) => request<Ticket>(`${base}/${id}`, { signal }),
  create: (data) =>
    request<Ticket>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStatus: (id, status) =>
    request<Ticket>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
