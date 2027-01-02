import type { Service, ServiceChanges } from "../../domain/entities/service";
import type { ServiceRepository } from "../../domain/repositories/service.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateService(services: ServiceRepository) {
  return async (service: Service, data: ServiceChanges) => {
    const changes = changedFields<ServiceChanges>(service, data);
    if (Object.keys(changes).length > 0) await services.update(service.id, changes);
  };
}
