import type { CustomerRepository } from "../../domain/repositories/customer.repository";

export function buildListCustomers(customers: CustomerRepository) {
  return (query: string, signal?: AbortSignal) => customers.list(query, signal);
}
