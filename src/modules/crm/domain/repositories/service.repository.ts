import type { Service, ServiceChanges, ServiceInput } from "../entities/service";
import type { Page } from "../entities/record";

export interface ServiceRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Service>>;
  create(data: ServiceInput): Promise<Service>;
  update(id: string, data: ServiceChanges): Promise<Service>;
  deactivate(id: string): Promise<Service>;
}
