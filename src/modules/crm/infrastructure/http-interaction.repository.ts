import { request } from "@/lib/api/client";
import type { Interaction } from "../domain/entities/interaction";
import type { Page } from "../domain/entities/record";
import type { InteractionRepository } from "../domain/repositories/interaction.repository";

const base = "/api/crm/interactions";

export const httpInteractionRepository: InteractionRepository = {
  list: (customerId, offset, signal) =>
    request<Page<Interaction>>(
      `${base}?customer_id=${customerId}&limit=20&offset=${offset}`,
      { signal },
    ),
  create: (data) =>
    request<Interaction>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
