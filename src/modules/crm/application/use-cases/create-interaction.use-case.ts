import type { InteractionInput } from "../../domain/entities/interaction";
import type { InteractionRepository } from "../../domain/repositories/interaction.repository";

export function buildCreateInteraction(interactions: InteractionRepository) {
  return (data: InteractionInput) => interactions.create(data);
}
