import { publicRequest, request, withSessionLock } from "@/lib/api/client";
import type { AuthenticatedUser } from "../domain/entities/authenticated-user";
import type { SessionRepository } from "../domain/repositories/session.repository";

const base = "/api/auth";

function post<T>(path: string, body: unknown) {
  return publicRequest<T>(`${base}/${path}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export const httpSessionRepository: SessionRepository = {
  getCurrentUser: (signal) =>
    request<AuthenticatedUser>(`${base}/session`, { signal }),
  hasActiveSession: (signal) =>
    publicRequest(`${base}/session`, { signal }).then(
      () => true,
      () => false,
    ),
  signIn: async (credentials) => {
    await post("login", credentials);
  },
  signOut: () =>
    withSessionLock(() => post<{ revoked: boolean }>("logout", {})),
  register: async (input) => {
    await post("register", input);
  },
  updateProfile: async (input) => {
    await request(`${base}/profile`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteAccount: async () => {
    // Renews an expired session first: `request` takes the same lock and would wait forever inside it.
    await request(`${base}/session`);
    await withSessionLock(() =>
      publicRequest(`${base}/profile`, { method: "DELETE" }),
    );
  },
};
