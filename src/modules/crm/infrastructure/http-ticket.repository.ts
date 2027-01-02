import { request } from "@/lib/api/client";
import type { Ticket } from "../domain/entities/ticket";
import type { Page } from "../domain/entities/record";
import type { TicketRepository } from "../domain/repositories/ticket.repository";

const base = "/api/crm/tickets";

export const httpTicketRepository: TicketRepository = {
  list: (query, signal) =>
    request<Page<Ticket>>(`${base}?${query}`, { signal }),
  get: (id, signal) => request<Ticket>(`${base}/${id}`, { signal }),
  create: (data) =>
    request<Ticket>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Ticket>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
