import type { Interaction, InteractionChanges, InteractionInput } from "../entities/interaction";
import type { ExpectedVersion, Page } from "../entities/record";

export interface InteractionRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Interaction>>;
  create(data: InteractionInput): Promise<Interaction>;
  update(id: string, data: InteractionChanges & ExpectedVersion): Promise<Interaction>;
}
