import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildGetCustomer(customers: CustomerRepository) {
  return (id: string, signal?: AbortSignal) => customers.get(id, signal);
}
