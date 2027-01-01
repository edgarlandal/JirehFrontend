import { Result } from "@/shared/domain/result";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { customerMapper } from "../mappers/customer.mapper";

export class ListCustomersUseCase {
  constructor(private readonly customers: CustomerRepository) {}

  async execute() {
    try {
      const customers = await this.customers.findAll();
      return Result.ok(customers.map(customerMapper.toDto));
    } catch {
      return Result.fail({ code: "PERSISTENCE_ERROR" as const, message: "Customers could not be loaded." });
    }
  }
}
