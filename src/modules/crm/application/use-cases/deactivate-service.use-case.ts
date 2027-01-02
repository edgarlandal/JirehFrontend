import type { ServiceRepository } from "../../domain/repositories/service.repository";

export function buildDeactivateService(services: ServiceRepository) {
  return (id: string) => services.deactivate(id);
}
