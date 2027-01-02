import { afterEach, expect, test, vi } from "vitest";
import { handleCrmGateway } from "@/modules/crm/infrastructure/crm-gateway";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "token" }) }) }));

afterEach(() => vi.unstubAllGlobals());

function patchCustomer(upstream: Response) {
  vi.stubGlobal("fetch", async () => upstream);
  const path = ["customers", "11111111-1111-4111-8111-111111111111"];
  return handleCrmGateway(
    new Request(`http://app.test/api/crm/${path.join("/")}`, {
      method: "PATCH",
      headers: { Origin: "http://app.test", Host: "app.test" },
      body: "{}",
    }),
    { params: Promise.resolve({ path }) },
  );
}

test("an empty success from the API stays a success", async () => {
  const response = await patchCustomer(new Response(null, { status: 204 }));
  expect(response.status).toBe(204);
  expect(response.headers.get("cache-control")).toBe("no-store");
});

test("a success with an unreadable body is an error", async () => {
  expect((await patchCustomer(new Response("<html>"))).status).toBe(503);
});
