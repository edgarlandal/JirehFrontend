import { request } from "@/lib/api/client";
import type { Customer } from "../domain/entities/customer";
import type { Page } from "../domain/entities/record";
import type { CustomerRepository } from "../domain/repositories/customer.repository";

const base = "/api/crm/customers";

export const httpCustomerRepository: CustomerRepository = {
  list: (query, signal) =>
    request<Page<Customer>>(`${base}?${query}`, { signal }),
  get: (id, signal) => request<Customer>(`${base}/${id}`, { signal }),
  create: (data) =>
    request<Customer>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Customer>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  archive: (id) =>
    request<Customer>(`${base}/${id}/archive`, { method: "POST" }),
};
