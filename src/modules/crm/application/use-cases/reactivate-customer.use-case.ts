import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildReactivateCustomer(customers: CustomerRepository) {
  return (id: string) => customers.update(id, { status: "ACTIVE" });
}
