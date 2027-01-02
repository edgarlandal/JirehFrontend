import type { InteractionRepository } from "../../domain/repositories/interaction.repository";

export function buildListInteractions(interactions: InteractionRepository) {
  return (query: string, signal?: AbortSignal) => interactions.list(query, signal);
}
