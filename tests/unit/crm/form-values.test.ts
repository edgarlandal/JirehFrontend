import { expect, test } from "vitest";
import { dateValue, requiredText } from "@/modules/crm/presentation/form-values";

test("required text rejects whitespace and trims valid content", () => {
  const form = new FormData();
  form.set("summary", "   ");
  expect(() => requiredText(form, "summary", "Resumen")).toThrow(/resumen/);
  form.set("summary", "  Seguimiento acordado  ");
  expect(requiredText(form, "summary", "Resumen")).toBe("Seguimiento acordado");
});

test("dates are sent in UTC and invalid dates are rejected", () => {
  const form = new FormData();
  form.set("starts_at", "2026-10-29T09:30:00-07:00");
  expect(dateValue(form, "starts_at")).toBe("2026-10-29T16:30:00.000Z");
  form.set("starts_at", "invalid");
  expect(() => dateValue(form, "starts_at")).toThrow(/fecha/);
});
