import { Result } from "@/shared/domain/result";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { customerMapper } from "../mappers/customer.mapper";
import { z } from "zod";

export class GetCustomerUseCase {
  constructor(private readonly customers: CustomerRepository) {}

  async execute(id: string) {
    if (!z.string().uuid().safeParse(id.trim()).success) return Result.fail({ code: "INVALID_ID" as const, message: "Customer ID must be a valid UUID." });
    try {
      const customer = await this.customers.findById(id.trim());
      if (!customer) return Result.fail({ code: "NOT_FOUND" as const, message: "Customer not found." });
      return Result.ok(customerMapper.toDto(customer));
    } catch {
      return Result.fail({ code: "PERSISTENCE_ERROR" as const, message: "Customer could not be loaded." });
    }
  }
}
