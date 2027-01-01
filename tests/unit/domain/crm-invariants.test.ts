import { describe, expect, it } from "vitest";
import { Appointment } from "@/modules/crm/domain/entities/appointment.entity";
import { Ticket } from "@/modules/crm/domain/entities/ticket.entity";

describe("CRM invariants", () => {
  it("requires appointment end time to follow its start time", () => {
    const startsAt = new Date("2026-12-13T10:00:00Z");
    const result = Appointment.create({
      id: crypto.randomUUID(),
      customerId: crypto.randomUUID(),
      assignedToId: "user-1",
      title: "Product demo",
      description: null,
      startsAt,
      endsAt: startsAt,
      location: null,
      status: "SCHEDULED",
      createdById: "user-1",
    });
    expect(result.ok).toBe(false);
  });

  it("requires a ticket to be resolved before closing", () => {
    const ticket = Ticket.create({
      id: crypto.randomUUID(),
      customerId: crypto.randomUUID(),
      subject: "Cannot sign in",
      description: "The sign-in page rejects valid credentials.",
      priority: "HIGH",
      status: "OPEN",
      assignedToId: null,
      createdById: "user-1",
    });
    expect(ticket.ok).toBe(true);
    if (!ticket.ok) return;
    expect(ticket.value.changeStatus("CLOSED").ok).toBe(false);
    const resolved = ticket.value.changeStatus("RESOLVED");
    expect(resolved.ok).toBe(true);
    if (resolved.ok) expect(resolved.value.changeStatus("CLOSED").ok).toBe(true);
  });
});
