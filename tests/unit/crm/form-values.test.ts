import { afterEach, expect, test, vi } from "vitest";
import { dateValue, dayRange, editedDate, optionValue, requiredText, weekOf } from "@/modules/crm/presentation/form-values";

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

test.each([
  ["a Monday, across the new year", "2026-12-28", ["2026-12-21", "2026-12-28", "2027-01-03", "2027-01-04"]],
  ["the Sunday of that week", "2027-01-03", ["2026-12-21", "2026-12-28", "2027-01-03", "2027-01-04"]],
  ["the day clocks go forward", "2027-03-14", ["2027-03-01", "2027-03-08", "2027-03-14", "2027-03-15"]],
  ["the day clocks go back", "2026-11-01", ["2026-10-19", "2026-10-26", "2026-11-01", "2026-11-02"]],
])("a week runs from Monday to Sunday for %s", (_, day, [previous, from, until, next]) => {
  vi.stubEnv("TZ", "America/Tijuana");
  expect(weekOf(day)).toEqual({ previous, from, until, next });
});

test.each(["", "2027-02-31", "hoy"])("the invalid day %j opens the current local week", (day) => {
  vi.stubEnv("TZ", "America/Tijuana");
  // Already Monday in UTC, still Sunday here.
  vi.useFakeTimers({ now: new Date("2027-01-04T05:00:00Z") });
  expect(weekOf(day).from).toBe("2026-12-28");
  vi.useRealTimers();
});
