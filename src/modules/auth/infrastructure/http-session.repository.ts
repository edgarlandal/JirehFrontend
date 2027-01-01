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
};
