import type { Interaction, InteractionInput } from "../entities/interaction";
import type { Page } from "../entities/record";

export interface InteractionRepository {
  list(customerId: string, offset: number, signal?: AbortSignal): Promise<Page<Interaction>>;
  create(data: InteractionInput): Promise<Interaction>;
}
