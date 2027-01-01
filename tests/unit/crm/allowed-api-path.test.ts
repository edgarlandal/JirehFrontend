import { expect, test } from "vitest";
import { isAllowedApiPath } from "@/modules/crm/application/allowed-api-path";

const id = "11111111-1111-4111-8111-111111111111";

test.each([
  ["/customers", "POST"],
  [`/tickets/${id}`, "PATCH"],
  [`/customers/${id}/archive`, "POST"],
  ["/admin", "GET"],
])("gateway allows %s %s", (path, method) => {
  expect(isAllowedApiPath(path, method)).toBe(true);
});

test.each([
  ["/admin", "POST"],
  ["/auth/register", "POST"],
  ["/users/me", "DELETE"],
  [`/tickets/${id}`, "DELETE"],
  ["/customers/../auth/login", "POST"],
  ["//evil.example", "GET"],
])("gateway rejects %s %s", (path, method) => {
  expect(isAllowedApiPath(path, method)).toBe(false);
});
