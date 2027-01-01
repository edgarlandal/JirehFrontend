import type { SessionRepository } from "../../domain/repositories/session.repository";

export function buildSignOut(sessions: SessionRepository) {
  return () => sessions.signOut();
}
