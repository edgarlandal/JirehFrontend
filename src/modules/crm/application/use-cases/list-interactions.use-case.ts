import type { InteractionRepository } from "../../domain/repositories/interaction.repository";

export function buildListInteractions(interactions: InteractionRepository) {
  return (customerId: string, offset: number, signal?: AbortSignal) => interactions.list(customerId, offset, signal);
}
