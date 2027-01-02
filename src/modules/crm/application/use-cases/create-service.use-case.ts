import type { ServiceInput } from "../../domain/entities/service";
import type { ServiceRepository } from "../../domain/repositories/service.repository";

export function buildCreateService(services: ServiceRepository) {
  return (data: ServiceInput) => services.create(data);
}
