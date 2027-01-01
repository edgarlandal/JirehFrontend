import type { Credentials, SessionRepository } from "../../domain/repositories/session.repository";

export function createSignIn(sessions: SessionRepository) {
  return (credentials: Credentials) => sessions.signIn(credentials);
}
