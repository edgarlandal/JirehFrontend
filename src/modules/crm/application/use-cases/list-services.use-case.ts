import type { ServiceRepository } from "../../domain/repositories/service.repository";

export function buildListServices(services: ServiceRepository) {
  return (query: string, signal?: AbortSignal) => services.list(query, signal);
}
