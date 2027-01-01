import type { SessionRepository } from "../../domain/repositories/session.repository";

export function createSignOut(sessions: SessionRepository) {
  return () => sessions.signOut();
}
