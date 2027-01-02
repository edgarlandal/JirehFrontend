import type { Customer, CustomerInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateCustomer(customers: CustomerRepository) {
  return (customer: Customer, data: CustomerInput) =>
    saveChanges<CustomerInput>(customer, data, (id, changes) => customers.update(id, changes));
}
