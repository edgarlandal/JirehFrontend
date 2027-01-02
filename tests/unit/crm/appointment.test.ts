import { expect, test } from "vitest";
import { endsAfterStart, isWebUrl } from "@/modules/crm/domain/entities/appointment";

test.each([
  ["https://meet.example.com/abc", true],
  ["HTTP://meet.example.com", true],
  ["javascript:alert(1)", false],
  [" javascript:alert('https://x')", false],
  ["data:text/html,https://x", false],
  ["meet.example.com/abc", false],
])("a meeting link must be a web address: %s", (url, expected) => {
  expect(isWebUrl(url)).toBe(expected);
});

test.each([
  ["2027-01-10T16:00:00Z", "2027-01-10T17:00:00.000Z", true],
  ["2027-01-10T16:00:00Z", "2027-01-10T16:00:00.000Z", false],
  ["2027-01-10T16:00:00Z", "2027-01-10T15:00:00.000Z", false],
  // The saved end and the edited start may use different offsets.
  ["2027-01-10T16:00:00.000Z", "2027-01-10T09:00:00-08:00", true],
])("an appointment from %s to %s is valid: %s", (start, end, expected) => {
  expect(endsAfterStart(start, end)).toBe(expected);
});
