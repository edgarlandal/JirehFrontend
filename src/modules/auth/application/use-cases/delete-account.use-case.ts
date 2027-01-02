import type { SessionRepository } from "../../domain/repositories/session.repository";

export function buildDeleteAccount(sessions: SessionRepository) {
  return () => sessions.deleteAccount();
}
