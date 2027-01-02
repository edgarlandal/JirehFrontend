import type { Interaction, InteractionChanges } from "../../domain/entities/interaction";
import type { InteractionRepository } from "../../domain/repositories/interaction.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateInteraction(interactions: InteractionRepository) {
  return async (interaction: Interaction, data: InteractionChanges) => {
    const changes = changedFields<InteractionChanges>(interaction, data);
    if (Object.keys(changes).length > 0) await interactions.update(interaction.id, changes);
  };
}
