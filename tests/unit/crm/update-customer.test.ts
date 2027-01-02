import { expect, test, vi } from "vitest";
import { buildUpdateCustomer } from "@/modules/crm/application/use-cases/update-customer.use-case";
import type { Customer, CustomerInput } from "@/modules/crm/domain/entities/customer";
import type { CustomerRepository } from "@/modules/crm/domain/repositories/customer.repository";

const input: CustomerInput = {
  name: "Cliente",
  customer_type: "COMPANY",
  status: "ACTIVE",
  tax_id: null,
  notes: "Nota",
  assigned_to_id: "inactive-user",
};
const customer = { ...input, id: "customer-1", updated_at: "2026-12-01T10:00:00.123456Z" } as Customer;

test.each<[string, Partial<CustomerInput>]>([
  ["an edited field, without the unchanged assignee", { notes: "Otra nota" }],
  ["null for a cleared field", { notes: null }],
  ["null for a removed assignee", { assigned_to_id: null }],
])("sends only %s", async (_case, changes) => {
  const update = vi.fn();
  await buildUpdateCustomer({ update } as unknown as CustomerRepository)(customer, { ...input, ...changes });
  expect(update).toHaveBeenCalledExactlyOnceWith("customer-1", {
    ...changes,
    // Exactly as received, microseconds included.
    expected_updated_at: "2026-12-01T10:00:00.123456Z",
  });
});

test("does not call the API without changes", async () => {
  const update = vi.fn();
  await buildUpdateCustomer({ update } as unknown as CustomerRepository)(customer, { ...input });
  expect(update).not.toHaveBeenCalled();
});
