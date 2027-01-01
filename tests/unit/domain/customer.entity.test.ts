import { describe, expect, it } from "vitest";
import { Customer } from "@/modules/crm/domain/entities/customer.entity";

const props = {
  name: "Acme",
  customerType: "COMPANY" as const,
  status: "PROSPECT" as const,
  taxId: null,
  notes: null,
  assignedToId: null,
  createdById: "user-1",
};

describe("Customer", () => {
  it("normalizes names and creates valid customer entities", () => {
    const result = Customer.create({ ...props, name: "  Acme  " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.props.name).toBe("Acme");
    expect(result.value.props.id).toBeTruthy();
  });

  it("rejects an empty name and missing creator", () => {
    expect(Customer.create({ ...props, name: "  " }).ok).toBe(false);
    expect(Customer.create({ ...props, createdById: " " }).ok).toBe(false);
  });

  it("applies updates without mutating the original entity", () => {
    const customer = Customer.create(props);
    expect(customer.ok).toBe(true);
    if (!customer.ok) return;
    const changed = customer.value.update({ status: "ACTIVE" });
    expect(changed.ok).toBe(true);
    expect(customer.value.props.status).toBe("PROSPECT");
    if (changed.ok) expect(changed.value.props.status).toBe("ACTIVE");
  });
});
