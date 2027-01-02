import { afterEach, expect, test, vi } from "vitest";
import { dateValue, dayRange, editedDate, optionValue, requiredText } from "@/modules/crm/presentation/form-values";

afterEach(() => vi.unstubAllEnvs());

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

test("a select only accepts one of its options", () => {
  const options = { LOW: "Baja", HIGH: "Alta" };
  const form = new FormData();
  form.set("priority", "HIGH");
  expect(optionValue(form, "priority", options)).toBe("HIGH");
  for (const value of ["", "OTHER", "toString"]) {
    form.set("priority", value);
    expect(() => optionValue(form, "priority", options)).toThrow(/opción válida/);
  }
});

test("a saved date only changes when its control does", () => {
  vi.stubEnv("TZ", "America/Tijuana");
  const saved = "2026-10-29T16:30:45.123456Z";
  const form = new FormData();
  form.set("occurred_at", "2026-10-29T09:30");
  expect(editedDate(form, "occurred_at", saved)).toBe(saved);
  form.set("occurred_at", "2026-10-29T09:31");
  expect(editedDate(form, "occurred_at", saved)).toBe("2026-10-29T16:31:00.000Z");
});

test("a day range covers whole local days", () => {
  vi.stubEnv("TZ", "America/Tijuana");
  expect(dayRange("2026-10-29", "2026-10-29")).toEqual({
    from: "2026-10-29T07:00:00.000Z",
    until: "2026-10-30T06:59:59.999999Z",
  });
  // Clocks go forward: this day has 23 hours.
  expect(dayRange("2027-03-14", "2027-03-14")).toEqual({
    from: "2027-03-14T08:00:00.000Z",
    until: "2027-03-15T06:59:59.999999Z",
  });
});

test.each(["", "2027-02-31", "2027-13-01", "0050-01-01", "hoy"])("a day range ignores the invalid day %j", (day) => {
  expect(dayRange(day, day)).toEqual({ from: undefined, until: undefined });
});
