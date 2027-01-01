import type { CustomerInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildUpdateCustomer(customers: CustomerRepository) {
  return (id: string, data: Partial<CustomerInput>) => customers.update(id, data);
}
