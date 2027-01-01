import "server-only";
import { InMemoryEventBus } from "@/shared/infrastructure/event-bus";
import { DrizzleCustomerRepository } from "./persistence/drizzle-customer.repository";
import { CreateCustomerUseCase } from "../application/use-cases/create-customer.use-case";
import { GetCustomerUseCase } from "../application/use-cases/get-customer.use-case";
import { ListCustomersUseCase } from "../application/use-cases/list-customers.use-case";

const repository = new DrizzleCustomerRepository();
const eventBus = new InMemoryEventBus();

export const crmContainer = {
  createCustomer: new CreateCustomerUseCase(repository, eventBus),
  getCustomer: new GetCustomerUseCase(repository),
  listCustomers: new ListCustomersUseCase(repository),
};
