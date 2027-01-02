import type { Customer, CustomerInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateCustomer(customers: CustomerRepository) {
  // The API validates every field it receives, even unchanged ones: an inactive assignee would block the edit.
  return async (customer: Customer, data: CustomerInput) => {
    const changes = changedFields<CustomerInput>(customer, data);
    if (Object.keys(changes).length > 0) await customers.update(customer.id, changes);
  };
}
