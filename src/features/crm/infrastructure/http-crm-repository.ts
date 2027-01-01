import { request } from "@/lib/api/client";
import type { CrmRepository } from "../application/crm-repository";
import type {
  Appointment,
  AppointmentInput,
  AppointmentStatus,
  Comment,
  Customer,
  CustomerInput,
  Interaction,
  InteractionInput,
  Page,
  Ticket,
  TicketInput,
  TicketStatus,
  User,
} from "../domain/types";

const base = "/api/crm";

export const httpCrmRepository: CrmRepository = {
  customers: (query: string, signal?: AbortSignal) =>
    request<Page<Customer>>(`${base}/customers?${query}`, { signal }),
  customer: (id: string, signal?: AbortSignal) =>
    request<Customer>(`${base}/customers/${id}`, { signal }),
  createCustomer: (data: CustomerInput) =>
    request<Customer>(`${base}/customers`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCustomer: (id: string, data: Partial<CustomerInput>) =>
    request<Customer>(`${base}/customers/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  interactions: (id: string, offset: number, signal?: AbortSignal) =>
    request<Page<Interaction>>(
      `${base}/interactions?customer_id=${id}&limit=20&offset=${offset}`,
      { signal },
    ),
  createInteraction: (data: InteractionInput) =>
    request<Interaction>(`${base}/interactions`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  appointments: (id: string, offset: number, signal?: AbortSignal) =>
    request<Page<Appointment>>(
      `${base}/appointments?customer_id=${id}&limit=20&offset=${offset}`,
      { signal },
    ),
  createAppointment: (data: AppointmentInput) =>
    request<Appointment>(`${base}/appointments`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateAppointment: (id: string, status: AppointmentStatus) =>
    request<Appointment>(`${base}/appointments/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  tickets: (id: string, offset: number, signal?: AbortSignal) =>
    request<Page<Ticket>>(
      `${base}/tickets?customer_id=${id}&limit=20&offset=${offset}`,
      { signal },
    ),
  ticket: (id: string, signal?: AbortSignal) =>
    request<Ticket>(`${base}/tickets/${id}`, { signal }),
  createTicket: (data: TicketInput) =>
    request<Ticket>(`${base}/tickets`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateTicket: (id: string, status: TicketStatus) =>
    request<Ticket>(`${base}/tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  comments: (id: string, offset: number, signal?: AbortSignal) =>
    request<Page<Comment>>(
      `${base}/ticket-comments?ticket_id=${id}&limit=20&offset=${offset}`,
      { signal },
    ),
  createComment: (ticketId: string, body: string) =>
    request<Comment>(`${base}/ticket-comments`, {
      method: "POST",
      body: JSON.stringify({ ticket_id: ticketId, body, is_internal: true }),
    }),
  users: (offset: number, signal?: AbortSignal) =>
    request<Page<User>>(`${base}/admin?limit=100&offset=${offset}`, { signal }),
};
