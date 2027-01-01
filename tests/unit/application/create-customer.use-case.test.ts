import { describe, expect, it } from "vitest";
import type { Customer } from "@/modules/crm/domain/entities/customer.entity";
import type { CustomerRepository } from "@/modules/crm/domain/repositories/customer.repository";
import { CreateCustomerUseCase } from "@/modules/crm/application/use-cases/create-customer.use-case";
import type { CustomerEventPublisher } from "@/modules/crm/application/ports/customer-event-publisher.port";

class InMemoryCustomerRepository implements CustomerRepository {
  readonly items = new Map<string, Customer>();
  async save(customer: Customer) { this.items.set(customer.props.id, customer); }
  async findById(id: string) { return this.items.get(id) ?? null; }
  async findAll() { return [...this.items.values()]; }
}

describe("CreateCustomerUseCase", () => {
  it("persists a valid customer and publishes its domain event", async () => {
    const repository = new InMemoryCustomerRepository();
    const published: string[] = [];
    const events: CustomerEventPublisher = { publish: async (event) => { published.push(event.eventName); } };
    const useCase = new CreateCustomerUseCase(repository, events);

    const result = await useCase.execute({
      name: "Acme",
      customerType: "COMPANY",
      status: "PROSPECT",
      taxId: null,
      notes: null,
      assignedToId: null,
      createdById: "user-1",
    });

    expect(result.ok).toBe(true);
    expect(repository.items.size).toBe(1);
    expect(published).toEqual(["crm.customer-created"]);
  });

  it("returns a failure result when input is invalid", async () => {
    const repository = new InMemoryCustomerRepository();
    const events: CustomerEventPublisher = { publish: async () => undefined };
    const useCase = new CreateCustomerUseCase(repository, events);
    const result = await useCase.execute({ name: " ", customerType: "PERSON", createdById: "user-1" });
    expect(result.ok).toBe(false);
    expect(repository.items.size).toBe(0);
  });
});
