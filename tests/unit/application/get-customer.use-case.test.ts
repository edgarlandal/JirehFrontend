import { describe, expect, it } from "vitest";
import type { Customer } from "@/modules/crm/domain/entities/customer.entity";
import type { CustomerRepository } from "@/modules/crm/domain/repositories/customer.repository";
import { GetCustomerUseCase } from "@/modules/crm/application/use-cases/get-customer.use-case";

class InMemoryCustomerRepository implements CustomerRepository {
  constructor(private readonly customer: Customer | null = null) {}
  async save() {}
  async findById(id: string) { return this.customer?.props.id === id ? this.customer : null; }
  async findAll() { return this.customer ? [this.customer] : []; }
}

describe("GetCustomerUseCase", () => {
  it("returns a not-found result when the repository has no customer", async () => {
    const useCase = new GetCustomerUseCase(new InMemoryCustomerRepository());
    const result = await useCase.execute(crypto.randomUUID());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });

  it("rejects identifiers outside the database UUID format", async () => {
    const useCase = new GetCustomerUseCase(new InMemoryCustomerRepository());
    const result = await useCase.execute("not-a-uuid");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("INVALID_ID");
  });
});
