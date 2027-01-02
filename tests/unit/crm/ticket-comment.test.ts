import { expect, test } from "vitest";
import { wasEdited } from "@/modules/crm/domain/entities/ticket-comment";

test.each([
  ["the same instant", "2027-01-02T10:00:00.123456Z", false],
  // The API fills both dates on creation, a few microseconds apart.
  ["the creation itself", "2027-01-02T10:00:00.123999Z", false],
  ["a creation that crosses a second", "2027-01-02T10:00:01.000001Z", false],
  ["a later edit", "2027-01-02T10:00:05.000000Z", true],
])("a comment updated at %s", (_, updated_at, expected) => {
  expect(wasEdited({ created_at: "2027-01-02T10:00:00.123456Z", updated_at })).toBe(expected);
});
