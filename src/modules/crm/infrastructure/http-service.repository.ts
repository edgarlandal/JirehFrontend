import { request } from "@/lib/api/client";
import type { Service } from "../domain/entities/service";
import type { Page } from "../domain/entities/record";
import type { ServiceRepository } from "../domain/repositories/service.repository";

const base = "/api/crm/services";

export const httpServiceRepository: ServiceRepository = {
  list: (query, signal) =>
    request<Page<Service>>(`${base}?${query}`, { signal }),
  create: (data) =>
    request<Service>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Service>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deactivate: (id) =>
    request<Service>(`${base}/${id}/deactivate`, { method: "POST" }),
};
