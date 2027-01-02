import { expect, test } from "vitest";
import { safeReturnPath } from "@/modules/auth/domain/redirect";

const id = "11111111-1111-4111-8111-111111111111";

test.each([
  `/clientes/${id}?tab=citas`,
  `/clientes/${id}/tickets/${id}`,
  "/clientes?search=Acme&offset=20",
  "/servicios?search=Soporte&is_active=true",
])("login preserves the CRM destination %s", (path) => {
  expect(safeReturnPath(path)).toBe(path);
});

test.each([
  null,
  "https://evil.example",
  "//evil.example",
  "/\\evil.example",
  "javascript:alert(1)",
  "/api/auth/logout",
  "/clientes/../../api/auth/logout",
  "/clientes/%2e%2e/api",
  "/servicios/nuevo",
  "/serviciosx",
  "/clientes/%2f%2fevil.example",
  "/clientes\r\nLocation: evil",
])("login rejects the unsafe destination %j", (path) => {
  expect(safeReturnPath(path)).toBe("/clientes");
});
