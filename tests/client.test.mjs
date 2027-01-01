import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Compile the actual request module in memory; mock network and browser primitives only.
const source = (
  await readFile(new URL("../src/lib/api/client.ts", import.meta.url), "utf8")
).replace(
  '"@/lib/auth/redirect"',
  JSON.stringify(new URL("../src/lib/auth/redirect.ts", import.meta.url).href),
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ES2022,
  },
}).outputText;
const { request, ApiError } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);
const originalFetch = globalThis.fetch;
const originalNavigator = Object.getOwnPropertyDescriptor(
  globalThis,
  "navigator",
);
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

function browserFixture() {
  const redirects = [];
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { locks: { request: async (_name, action) => action() } },
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      location: {
        pathname: "/clientes",
        search: "?status=ACTIVE",
        replace: (url) => redirects.push(url),
      },
    },
  });
  return redirects;
}
function json(status, data = {}) {
  return Response.json(data, { status });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalNavigator)
    Object.defineProperty(globalThis, "navigator", originalNavigator);
  else delete globalThis.navigator;
  if (originalWindow)
    Object.defineProperty(globalThis, "window", originalWindow);
  else delete globalThis.window;
});

test("simultaneous unauthorized requests share a single refresh and retry once", async () => {
  const redirects = browserFixture();
  let valid = false;
  let refreshes = 0;
  globalThis.fetch = async (path) => {
    if (path === "/api/auth/session") return json(valid ? 200 : 401);
    if (path === "/api/auth/refresh") {
      refreshes++;
      await new Promise((resolve) => setTimeout(resolve, 10));
      valid = true;
      return json(200);
    }
    return json(valid ? 200 : 401, { items: [] });
  };
  const results = await Promise.all([
    request("/api/crm/customers"),
    request("/api/crm/tickets"),
    request("/api/crm/appointments"),
  ]);
  assert.equal(refreshes, 1);
  assert.equal(results.length, 3);
  assert.deepEqual(redirects, []);
});

test("a rotation completed in another tab does not reuse its old refresh token", async () => {
  browserFixture();
  let calls = 0;
  let refreshes = 0;
  globalThis.fetch = async (path) => {
    if (path === "/api/auth/session") return json(200);
    if (path === "/api/auth/refresh") {
      refreshes++;
      return json(401);
    }
    return json(++calls === 1 ? 401 : 200, { items: [] });
  };
  await request("/api/crm/customers");
  assert.equal(calls, 2);
  assert.equal(refreshes, 0);
});

test("invalid refresh returns to login with the original destination", async () => {
  const redirects = browserFixture();
  globalThis.fetch = async () => json(401);
  await assert.rejects(
    request("/api/crm/customers"),
    (error) => error instanceof ApiError && error.status === 401,
  );
  assert.deepEqual(redirects, [
    "/login?expired=1&next=%2Fclientes%3Fstatus%3DACTIVE",
  ]);
});

test("an outage during renewal does not log the user out", async () => {
  const redirects = browserFixture();
  globalThis.fetch = async (path) =>
    json(path === "/api/auth/refresh" ? 503 : 401);
  await assert.rejects(
    request("/api/crm/customers"),
    (error) => error.status === 503,
  );
  assert.deepEqual(redirects, []);
});

test("forbidden operations are not retried or mistaken for an expired session", async () => {
  const redirects = browserFixture();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return json(403);
  };
  await assert.rejects(
    request("/api/crm/admin"),
    (error) => error.status === 403,
  );
  assert.equal(calls, 1);
  assert.deepEqual(redirects, []);
});
