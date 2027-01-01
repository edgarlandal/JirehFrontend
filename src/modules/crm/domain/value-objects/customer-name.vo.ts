import { Result } from "@/shared/domain/result";
import { InvalidCustomerError } from "../errors/customer.errors";

export class CustomerName {
  private constructor(readonly value: string) {}

  static create(value: string): Result<CustomerName, InvalidCustomerError> {
    const normalized = value.trim();
    if (!normalized) return Result.fail(new InvalidCustomerError("Customer name is required."));
    if (normalized.length > 255) return Result.fail(new InvalidCustomerError("Customer name cannot exceed 255 characters."));
    return Result.ok(new CustomerName(normalized));
  }
}
