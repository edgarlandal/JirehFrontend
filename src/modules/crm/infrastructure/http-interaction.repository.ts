import { request } from "@/lib/api/client";
import type { Interaction } from "../domain/entities/interaction";
import type { Page } from "../domain/entities/record";
import type { InteractionRepository } from "../domain/repositories/interaction.repository";

const base = "/api/crm/interactions";

export const httpInteractionRepository: InteractionRepository = {
  list: (query, signal) =>
    request<Page<Interaction>>(`${base}?${query}`, { signal }),
  create: (data) =>
    request<Interaction>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<Interaction>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
