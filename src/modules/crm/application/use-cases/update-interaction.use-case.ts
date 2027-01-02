import type { Interaction, InteractionChanges } from "../../domain/entities/interaction";
import type { InteractionRepository } from "../../domain/repositories/interaction.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateInteraction(interactions: InteractionRepository) {
  return (interaction: Interaction, data: InteractionChanges) =>
    saveChanges<InteractionChanges>(interaction, data, (id, changes) => interactions.update(id, changes));
}
