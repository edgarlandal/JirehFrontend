import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildArchiveCustomer(customers: CustomerRepository) {
  return (id: string) => customers.archive(id);
}
