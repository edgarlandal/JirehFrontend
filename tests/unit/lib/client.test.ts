import { afterEach, expect, test, vi } from "vitest";
import { ApiError, request } from "@/lib/api/client";

function stubBrowser() {
  const redirects: string[] = [];
  vi.stubGlobal("navigator", {
    locks: {
      request: async (_name: string, action: () => Promise<unknown>) =>
        action(),
    },
  });
  vi.stubGlobal("window", {
    location: {
      pathname: "/clientes",
      search: "?status=ACTIVE",
      replace: (url: string) => redirects.push(url),
    },
  });
  return redirects;
}

function stubFetch(reply: (path: string) => Response | Promise<Response>) {
  vi.stubGlobal("fetch", async (path: string) => reply(path));
}

function json(status: number, data = {}) {
  return Response.json(data, { status });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("simultaneous unauthorized requests share a single refresh and retry once", async () => {
  const redirects = stubBrowser();
  let valid = false;
  let refreshes = 0;
  stubFetch(async (path) => {
    if (path === "/api/auth/session") return json(valid ? 200 : 401);
    if (path === "/api/auth/refresh") {
      refreshes++;
      await new Promise((resolve) => setTimeout(resolve, 10));
      valid = true;
      return json(200);
    }
    return json(valid ? 200 : 401, { items: [] });
  });
  const results = await Promise.all([
    request("/api/crm/customers"),
    request("/api/crm/tickets"),
    request("/api/crm/appointments"),
  ]);
  expect(refreshes).toBe(1);
  expect(results).toHaveLength(3);
  expect(redirects).toEqual([]);
});

test("a rotation completed in another tab does not reuse its old refresh token", async () => {
  stubBrowser();
  let calls = 0;
  let refreshes = 0;
  stubFetch((path) => {
    if (path === "/api/auth/session") return json(200);
    if (path === "/api/auth/refresh") {
      refreshes++;
      return json(401);
    }
    return json(++calls === 1 ? 401 : 200, { items: [] });
  });
  await request("/api/crm/customers");
  expect(calls).toBe(2);
  expect(refreshes).toBe(0);
});

test("invalid refresh returns to login with the original destination", async () => {
  const redirects = stubBrowser();
  stubFetch(() => json(401));
  await expect(request("/api/crm/customers")).rejects.toSatisfy(
    (error) => error instanceof ApiError && error.status === 401,
  );
  expect(redirects).toEqual([
    "/login?expired=1&next=%2Fclientes%3Fstatus%3DACTIVE",
  ]);
});

test("an outage during renewal does not log the user out", async () => {
  const redirects = stubBrowser();
  stubFetch((path) => json(path === "/api/auth/refresh" ? 503 : 401));
  await expect(request("/api/crm/customers")).rejects.toMatchObject({
    status: 503,
  });
  expect(redirects).toEqual([]);
});

test("forbidden operations are not retried or mistaken for an expired session", async () => {
  const redirects = stubBrowser();
  let calls = 0;
  stubFetch(() => {
    calls++;
    return json(403);
  });
  await expect(request("/api/crm/admin")).rejects.toMatchObject({
    status: 403,
  });
  expect(calls).toBe(1);
  expect(redirects).toEqual([]);
});
