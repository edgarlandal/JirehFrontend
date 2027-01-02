import type { Customer, CustomerInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { saveChanges } from "../changed-fields";

export function buildReactivateCustomer(customers: CustomerRepository) {
  return (customer: Customer) =>
    saveChanges<CustomerInput>(customer, { status: "ACTIVE" }, (id, changes) => customers.update(id, changes));
}
