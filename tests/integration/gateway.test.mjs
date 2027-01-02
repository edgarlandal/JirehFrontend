import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";

const origin = "http://127.0.0.1:3101";
const id = "11111111-1111-4111-8111-111111111111";
const user = {
  id,
  firstname: "Usuario",
  lastname: "Prueba",
  email: "test@example.com",
  role: "user",
  is_active: true,
};
let access = "access-initial";
let refresh = "refresh-initial";
let unavailable = false;
let inactive = false;
let deletionError = null;
let lastUpstreamRequest;
let next;
let logs = "";

// An isolated contract fixture. No production API or database is used by these tests.
const upstream = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString();
  lastUpstreamRequest = {
    url: request.url,
    method: request.method,
    body,
    authorization: request.headers.authorization,
    forwardedFor: request.headers["x-forwarded-for"],
  };
  const reply = (status, data) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(data));
  };
  if (unavailable) return reply(503, { detail: "Offline for test" });
  if (request.url === "/api/v1/auth/register") {
    const input = JSON.parse(body);
    if (input.email === "taken@example.com")
      return reply(400, { detail: "Email is registerd" });
    if (input.email === "limited@example.com")
      return reply(429, { detail: "Rate limit exceeded" });
    return reply(201, {
      ...user,
      email: input.email,
      firstname: input.firstname,
      lastname: input.lastname,
    });
  }
  if (request.url === "/api/v1/auth/login") {
    const fields = new URLSearchParams(body);
    if (
      fields.get("username") !== user.email ||
      fields.get("password") !== "test-password"
    )
      return reply(400, { detail: "Invalids Credentials" });
    return reply(200, {
      access_token: access,
      refresh_token: refresh,
      token_type: "bearer",
    });
  }
  if (request.url === "/api/v1/auth/refresh") {
    if (JSON.parse(body).refresh_token !== refresh)
      return reply(401, { detail: "Refresh token expired" });
    access = "access-rotated";
    refresh = "refresh-rotated";
    return reply(200, {
      access_token: access,
      refresh_token: refresh,
      token_type: "bearer",
    });
  }
  if (request.url === "/api/v1/auth/logout")
    return reply(200, { detail: "Successfully logged out" });
  if (request.headers.authorization !== `Bearer ${access}`)
    return reply(401, { detail: "Invalid token" });
  if (inactive) return reply(400, { detail: "User inactive o disabled" });
  if (request.url === "/api/v1/users/me" && request.method === "DELETE") {
    if (deletionError) return reply(...deletionError);
    response.writeHead(204);
    return response.end();
  }
  if (request.url === "/api/v1/users/me") return reply(200, user);
  if (request.method === "DELETE") {
    response.writeHead(204);
    return response.end();
  }
  if (request.method === "PATCH" && "assigned_to_id" in JSON.parse(body))
    return reply(403, { detail: "Insufficient permissions" });
  if (request.method === "POST" || request.method === "PATCH")
    return reply(request.method === "POST" ? 201 : 200, {
      id,
      ...JSON.parse(body),
    });
  return reply(200, { items: [], total: 0, limit: 20, offset: 0 });
});

async function startNext(env = {}) {
  next = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3101",
    ],
    {
      env: {
        ...process.env,
        API_BASE_URL: `http://127.0.0.1:${upstream.address().port}/api/v1`,
        TRUSTED_IP_HEADER: "",
        ...env,
      },
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  next.stdout.on("data", (data) => {
    logs += data;
  });
  next.stderr.on("data", (data) => {
    logs += data;
  });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (next.exitCode !== null) throw new Error(logs);
    try {
      if ((await fetch(`${origin}/login`)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Next did not start: ${logs}`);
}

async function stopNext() {
  if (next && next.exitCode === null) {
    const exited = once(next, "exit");
    next.kill();
    await exited;
  }
}

before(async () => {
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  await startNext();
});

after(async () => {
  await stopNext();
  upstream.closeAllConnections();
  await new Promise((resolve) => upstream.close(resolve));
});

function cookieHeader(response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

async function login() {
  return fetch(`${origin}/api/auth/login`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: " TEST@example.com ",
      password: "test-password",
    }),
  });
}

test("direct private routes redirect to login with a return destination", async () => {
  const response = await fetch(`${origin}/clientes/${id}?tab=citas`, {
    redirect: "manual",
  });
  assert.equal(response.status, 307);
  const location = new URL(response.headers.get("location"), origin);
  assert.equal(location.pathname, "/login");
  assert.equal(location.searchParams.get("next"), `/clientes/${id}?tab=citas`);
});

test("anonymous API calls are rejected without leaking private data", async () => {
  assert.equal((await fetch(`${origin}/api/crm/customers`)).status, 401);
  assert.equal((await fetch(`${origin}/api/auth/session`)).status, 401);
});

test("cross-origin mutations and unsupported proxy paths are rejected", async () => {
  for (const path of [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/logout",
    "/api/auth/refresh",
    "/api/crm/customers",
  ]) {
    const response = await fetch(origin + path, {
      method: "POST",
      headers: { Origin: "https://evil.example" },
      body: "{}",
    });
    assert.equal(response.status, 403, path);
  }
  assert.equal(
    (await fetch(`${origin}/api/crm/auth/register`, { method: "POST" })).status,
    404,
  );
  assert.equal(
    (await fetch(`${origin}/api/crm/users`, { method: "POST" })).status,
    404,
  );
  assert.equal(
    (
      await fetch(`${origin}/api/crm/customers/${id}/unknown`, {
        method: "POST",
      })
    ).status,
    404,
  );
});

test("registration sends the four expected fields without creating a session", async () => {
  const payload = {
    email: " NEW@example.com ",
    firstname: " Ana ",
    lastname: " Pérez ",
    password: "Secret123",
    role: "admin",
  };
  const response = await fetch(`${origin}/api/auth/register`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { success: true });
  assert.deepEqual(JSON.parse(lastUpstreamRequest.body), {
    email: "new@example.com",
    firstname: "Ana",
    lastname: "Pérez",
    password: "Secret123",
  });
  assert.equal(response.headers.getSetCookie().length, 0);
});

test("registration reports validation, duplicate email and rate limits", async () => {
  const valid = {
    email: "new@example.com",
    firstname: "Ana",
    lastname: "Pérez",
    password: "Secret123",
  };
  for (const [payload, status] of [
    [{ ...valid, password: "short" }, 422],
    [{ ...valid, email: "taken@example.com" }, 400],
    [{ ...valid, email: "limited@example.com" }, 429],
  ]) {
    const response = await fetch(`${origin}/api/auth/register`, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    assert.equal(response.status, status);
    assert.equal(typeof (await response.json()).message, "string");
    assert.equal(response.headers.getSetCookie().length, 0);
  }
});

test("invalid credentials and invalid JSON do not create cookies", async () => {
  for (const body of [
    "not-json",
    "null",
    JSON.stringify({ email: user.email, password: "wrong" }),
  ]) {
    const response = await fetch(`${origin}/api/auth/login`, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body,
    });
    assert.equal(response.status, 400);
    assert.equal(response.headers.getSetCookie().length, 0);
  }
});

test("login translates OAuth form data and keeps tokens in HttpOnly cookies", async () => {
  const response = await login();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.getSetCookie().length, 2);
  for (const cookie of response.headers.getSetCookie()) {
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /Secure/i);
    assert.match(cookie, /SameSite=lax/i);
  }
  const session = await fetch(`${origin}/api/auth/session`, {
    headers: { Cookie: cookieHeader(response) },
  });
  assert.deepEqual(await session.json(), user);
});

test("CRM forwards the payload and bearer token while preserving backend permissions", async () => {
  const cookies = cookieHeader(await login());
  const payload = {
    name: "Cliente de prueba",
    customer_type: "COMPANY",
    status: "PROSPECT",
    notes: null,
    tax_id: null,
  };
  const created = await fetch(`${origin}/api/crm/customers`, {
    method: "POST",
    headers: {
      Origin: origin,
      Cookie: cookies,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  assert.equal(created.status, 201);
  assert.deepEqual(JSON.parse(lastUpstreamRequest.body), payload);
  assert.equal(lastUpstreamRequest.authorization, `Bearer ${access}`);
  assert.equal(
    (
      await fetch(`${origin}/api/crm/customers/${id}`, {
        method: "PATCH",
        headers: { Origin: origin, Cookie: cookies },
        body: JSON.stringify({ assigned_to_id: id }),
      })
    ).status,
    403,
  );
});

test("the gateway only deletes users, and only from this origin", async () => {
  const cookies = cookieHeader(await login());
  const remove = (path, from = origin) =>
    fetch(`${origin}/api/crm/${path}/${id}`, {
      method: "DELETE",
      headers: { Origin: from, Cookie: cookies },
    });
  lastUpstreamRequest = undefined;
  assert.equal((await remove("admin", "https://evil.example")).status, 403);
  assert.equal((await remove("customers")).status, 404);
  assert.equal(lastUpstreamRequest, undefined);
  const response = await remove("admin");
  assert.equal(response.status, 204);
  assert.equal(lastUpstreamRequest.method, "DELETE");
  assert.equal(lastUpstreamRequest.url, `/api/v1/admin/${id}`);
  assert.equal(lastUpstreamRequest.authorization, `Bearer ${access}`);
});

test("a deactivated account is rejected as an ended session", async () => {
  const cookies = cookieHeader(await login());
  inactive = true;
  try {
    const response = await fetch(`${origin}/api/crm/customers`, {
      headers: { Cookie: cookies },
    });
    assert.equal(response.status, 401);
    assert.doesNotMatch(await response.text(), /inactive/);
  } finally {
    inactive = false;
  }
});

test("a person only changes their own names, and only from this origin", async () => {
  const cookies = cookieHeader(await login());
  const update = (body, headers = {}) =>
    fetch(`${origin}/api/auth/profile`, {
      method: "PATCH",
      headers: { Origin: origin, Cookie: cookies, ...headers },
      body: JSON.stringify(body),
    });
  const valid = { firstname: " Ana ", lastname: "Pérez" };
  lastUpstreamRequest = undefined;
  assert.equal((await update(valid, { Origin: "https://evil.example" })).status, 403);
  assert.equal((await update(valid, { Cookie: "" })).status, 401);
  for (const body of [null, {}, { ...valid, lastname: " " }, { ...valid, firstname: 1 }])
    assert.equal((await update(body)).status, 422);
  assert.equal(lastUpstreamRequest, undefined);

  const response = await update({ ...valid, role: "admin", email: "x@example.com" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(lastUpstreamRequest.method, "PATCH");
  assert.equal(lastUpstreamRequest.url, "/api/v1/users/me");
  assert.equal(lastUpstreamRequest.authorization, `Bearer ${access}`);
  assert.deepEqual(JSON.parse(lastUpstreamRequest.body), { firstname: "Ana", lastname: "Pérez" });
});

test("deleting the account only ends the session when the API confirms it", async () => {
  const cookies = cookieHeader(await login());
  const remove = (from = origin) =>
    fetch(`${origin}/api/auth/profile`, {
      method: "DELETE",
      headers: { Origin: from, Cookie: cookies },
    });
  lastUpstreamRequest = undefined;
  assert.equal((await remove("https://evil.example")).status, 403);
  assert.equal(lastUpstreamRequest, undefined);
  try {
    for (const [status, detail] of [
      [409, "User has CRM history and can only be deactivated"],
      [403, "Operation not permitted: insfficient privileges"],
      [503, "Offline for test"],
    ]) {
      deletionError = [status, { detail }];
      const response = await remove();
      assert.equal(response.status, status);
      assert.equal(response.headers.getSetCookie().length, 0);
      const { message } = await response.json();
      assert.ok(message && !message.includes(detail));
    }
  } finally {
    deletionError = null;
  }
  const response = await remove();
  assert.equal(response.status, 200);
  assert.equal(response.headers.getSetCookie().length, 2);
  for (const cookie of response.headers.getSetCookie())
    assert.match(cookie, /expires=Thu, 01 Jan 1970/i);
});

test("expired access is rejected and refresh replaces both cookies", async () => {
  const staleCookies = cookieHeader(await login());
  access = "expired-now";
  assert.equal(
    (
      await fetch(`${origin}/api/auth/session`, {
        headers: { Cookie: staleCookies },
      })
    ).status,
    401,
  );
  const response = await fetch(`${origin}/api/auth/refresh`, {
    method: "POST",
    headers: { Origin: origin, Cookie: staleCookies },
  });
  assert.equal(response.status, 200);
  const session = await fetch(`${origin}/api/auth/session`, {
    headers: { Cookie: cookieHeader(response) },
  });
  assert.equal(session.status, 200);
  assert.equal((await session.json()).id, id);
  const reused = await fetch(`${origin}/api/auth/refresh`, {
    method: "POST",
    headers: { Origin: origin, Cookie: staleCookies },
  });
  assert.equal(reused.status, 401);
  assert.equal(reused.headers.getSetCookie().length, 2);
});

test("backend downtime preserves the session during refresh, and logout still clears it", async () => {
  const cookies = cookieHeader(await login());
  unavailable = true;
  try {
    const refreshResponse = await fetch(`${origin}/api/auth/refresh`, {
      method: "POST",
      headers: { Origin: origin, Cookie: cookies },
    });
    assert.equal(refreshResponse.status, 503);
    assert.equal(refreshResponse.headers.getSetCookie().length, 0);
    const response = await fetch(`${origin}/api/auth/logout`, {
      method: "POST",
      headers: { Origin: origin, Cookie: cookies },
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true, revoked: false });
    assert.equal(response.headers.getSetCookie().length, 2);
    for (const cookie of response.headers.getSetCookie())
      assert.match(cookie, /expires=Thu, 01 Jan 1970/i);
  } finally {
    unavailable = false;
  }
});

// Last on purpose: it restarts Next with the variable set.
test("the client address only reaches the API from the trusted header", async () => {
  const forwarded = async (headers) => {
    await fetch(`${origin}/api/auth/login`, {
      method: "POST",
      headers: { Origin: origin, "X-Forwarded-For": "203.0.113.66", ...headers },
      body: JSON.stringify({ email: user.email, password: "wrong" }),
    });
    assert.equal(lastUpstreamRequest.url, "/api/v1/auth/login");
    return lastUpstreamRequest.forwardedFor;
  };
  assert.equal(await forwarded({ "X-Real-IP": "198.51.100.7" }), undefined);

  await stopNext();
  await startNext({ TRUSTED_IP_HEADER: "x-real-ip" });
  assert.equal(await forwarded({ "X-Real-IP": "198.51.100.7" }), "198.51.100.7");
  assert.equal(await forwarded({ "X-Real-IP": "2001:db8::7" }), "2001:db8::7");
  assert.equal(await forwarded({ "X-Real-IP": "198.51.100.7, 10.0.0.1" }), undefined);
  assert.equal(await forwarded({}), undefined);
  const cookies = cookieHeader(await login());
  await fetch(`${origin}/api/crm/customers`, {
    headers: { Cookie: cookies, "X-Real-IP": "198.51.100.8" },
  });
  assert.equal(lastUpstreamRequest.forwardedFor, "198.51.100.8");
});
