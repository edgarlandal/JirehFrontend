import type { Service, ServiceChanges } from "../../domain/entities/service";
import type { ServiceRepository } from "../../domain/repositories/service.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateService(services: ServiceRepository) {
  return (service: Service, data: ServiceChanges) =>
    saveChanges<ServiceChanges>(service, data, (id, changes) => services.update(id, changes));
}
