import type { Credentials, SessionRepository } from "../../domain/repositories/session.repository";

export function buildSignIn(sessions: SessionRepository) {
  return (credentials: Credentials) => sessions.signIn(credentials);
}
