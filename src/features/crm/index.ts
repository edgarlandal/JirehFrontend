// Composition root: connect the application port to its HTTP adapter.
import { createCrmUseCases } from "./application/crm";
import { httpCrmRepository } from "./infrastructure/http-crm-repository";

export const crm = createCrmUseCases(httpCrmRepository);
