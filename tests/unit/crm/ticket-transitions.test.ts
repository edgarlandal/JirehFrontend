import { expect, test } from "vitest";
import { ticketTransitions } from "@/modules/crm/domain/entities/ticket";

test("a ticket must be resolved before closing and can be reopened", () => {
  expect(ticketTransitions.OPEN).not.toContain("CLOSED");
  expect(ticketTransitions.RESOLVED).toEqual(["CLOSED", "OPEN"]);
  expect(ticketTransitions.CLOSED).toEqual(["OPEN"]);
});
