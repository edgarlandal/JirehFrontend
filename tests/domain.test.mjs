import assert from "node:assert/strict";
import { test } from "node:test";
import { safeReturnPath } from "../src/lib/auth/redirect.ts";
import { isAllowedApiPath } from "../src/lib/api/paths.ts";
import { dateValue, requiredText } from "../src/features/crm/form-values.ts";
import { ticketTransitions } from "../src/features/crm/labels.ts";
import { parseRegistration } from "../src/lib/auth/registration.ts";

test("registration normalizes identity, preserves password, and only forwards allowed fields", () => {
  assert.deepEqual(
    parseRegistration({
      email: " USER@example.com ",
      firstname: " Ana ",
      lastname: " Pérez ",
      password: " Secret123 ",
      role: "admin",
    }),
    {
      email: "user@example.com",
      firstname: "Ana",
      lastname: "Pérez",
      password: " Secret123 ",
    },
  );
});

test("registration rejects missing data and passwords outside backend policy", () => {
  const input = {
    email: "user@example.com",
    firstname: "Ana",
    lastname: "Pérez",
    password: "Secret123",
  };
  for (const value of [
    null,
    {},
    { ...input, firstname: " " },
    { ...input, email: "bad-email" },
  ])
    assert.throws(() => parseRegistration(value));
  for (const password of [
    "short1A",
    "lowercase123",
    "UPPERCASE123",
    "NoNumbersHere",
    "A1" + "a".repeat(1024),
  ])
    assert.throws(() => parseRegistration({ ...input, password }));
});

const id = "11111111-1111-4111-8111-111111111111";

test("login preserves a customer/ticket destination and its filters", () => {
  assert.equal(
    safeReturnPath(`/clientes/${id}?tab=citas`),
    `/clientes/${id}?tab=citas`,
  );
  assert.equal(
    safeReturnPath(`/clientes/${id}/tickets/${id}`),
    `/clientes/${id}/tickets/${id}`,
  );
  assert.equal(
    safeReturnPath("/clientes?search=Acme&offset=20"),
    "/clientes?search=Acme&offset=20",
  );
});

test("login rejects external destinations and paths outside the CRM", () => {
  for (const path of [
    null,
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/api/auth/logout",
    "/clientes/../../api/auth/logout",
    "/clientes/%2e%2e/api",
    "/clientes/%2f%2fevil.example",
    "/clientes\r\nLocation: evil",
  ]) {
    assert.equal(safeReturnPath(path), "/clientes", String(path));
  }
});

test("gateway only exposes supported CRM methods and the read-only team directory", () => {
  assert.equal(isAllowedApiPath("/customers", "POST"), true);
  assert.equal(isAllowedApiPath(`/tickets/${id}`, "PATCH"), true);
  assert.equal(isAllowedApiPath(`/customers/${id}/archive`, "POST"), true);
  assert.equal(isAllowedApiPath("/admin", "GET"), true);
  for (const [path, method] of [
    ["/admin", "POST"],
    ["/auth/register", "POST"],
    ["/users/me", "DELETE"],
    [`/tickets/${id}`, "DELETE"],
    ["/customers/../auth/login", "POST"],
    ["//evil.example", "GET"],
  ]) {
    assert.equal(isAllowedApiPath(path, method), false);
  }
});

test("forms reject whitespace-only text and convert dates with an explicit timezone", () => {
  const form = new FormData();
  form.set("summary", "   ");
  assert.throws(() => requiredText(form, "summary", "Resumen"), /resumen/);
  form.set("summary", "  Seguimiento acordado  ");
  assert.equal(
    requiredText(form, "summary", "Resumen"),
    "Seguimiento acordado",
  );
  form.set("starts_at", "2026-10-29T09:30:00-07:00");
  assert.equal(dateValue(form, "starts_at"), "2026-10-29T16:30:00.000Z");
  form.set("starts_at", "invalid");
  assert.throws(() => dateValue(form, "starts_at"), /fecha/);
});

test("a ticket must be resolved before closing and can be reopened", () => {
  assert.equal(ticketTransitions.OPEN.includes("CLOSED"), false);
  assert.deepEqual(ticketTransitions.RESOLVED, ["CLOSED", "OPEN"]);
  assert.deepEqual(ticketTransitions.CLOSED, ["OPEN"]);
});
