import type { CustomerInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildCreateCustomer(customers: CustomerRepository) {
  return (data: CustomerInput) => customers.create(data);
}
