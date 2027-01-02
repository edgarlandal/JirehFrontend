import { request } from "@/lib/api/client";
import type { Contact } from "../domain/entities/contact";
import type { Page } from "../domain/entities/record";
import type { ContactRepository } from "../domain/repositories/contact.repository";

const base = "/api/crm/contacts";

export const httpContactRepository: ContactRepository = {
  list: (query, signal) =>
    request<Page<Contact>>(`${base}?${query}`, { signal }),
  create: (data) =>
    request<Contact>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Contact>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deactivate: (id) =>
    request<Contact>(`${base}/${id}/deactivate`, { method: "POST" }),
};
