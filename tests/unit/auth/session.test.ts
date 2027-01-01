import { afterEach, expect, test, vi } from "vitest";
import { authUseCases } from "@/modules/auth/infrastructure/auth.container";

function stubBrowser(status: number, data = {}) {
  let locked = false;
  const replace = vi.fn();
  const sent: { path: string; locked: boolean; body: unknown }[] = [];
  vi.stubGlobal("navigator", {
    locks: {
      request: async (_name: string, action: () => Promise<unknown>) => {
        locked = true;
        try {
          return await action();
        } finally {
          locked = false;
        }
      },
    },
  });
  vi.stubGlobal("window", { location: { pathname: "/login", search: "", replace } });
  vi.stubGlobal("fetch", async (path: string, init: RequestInit) => {
    sent.push({ path, locked, body: init.body && JSON.parse(String(init.body)) });
    return Response.json(data, { status });
  });
  return { sent, replace };
}

afterEach(() => vi.unstubAllGlobals());

test("checking for a session on the login page neither renews nor redirects", async () => {
  const { sent, replace } = stubBrowser(401);
  expect(await authUseCases.hasActiveSession()).toBe(false);
  expect(sent.map(({ path }) => path)).toEqual(["/api/auth/session"]);
  expect(replace).not.toHaveBeenCalled();
});

test("signing out holds the session lock and reports a local-only logout", async () => {
  const { sent } = stubBrowser(200, { revoked: false });
  expect(await authUseCases.signOut()).toEqual({ revoked: false });
  expect(sent).toEqual([{ path: "/api/auth/logout", locked: true, body: {} }]);
});

test("registration sends nothing until the data is valid", async () => {
  const { sent } = stubBrowser(201);
  const input = { email: " ANA@example.com ", firstname: "Ana", lastname: "Pérez", password: "weak" };
  await expect(authUseCases.register(input)).rejects.toThrow("La contraseña debe tener");
  expect(sent).toEqual([]);
  await authUseCases.register({ ...input, password: "Secret123", role: "admin" });
  expect(sent[0]?.body).toEqual({ email: "ana@example.com", firstname: "Ana", lastname: "Pérez", password: "Secret123" });
});
