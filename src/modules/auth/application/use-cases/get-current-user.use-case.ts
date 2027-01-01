import type { SessionRepository } from "../../domain/repositories/session.repository";

export function buildGetCurrentUser(sessions: SessionRepository) {
  return (signal?: AbortSignal) => sessions.getCurrentUser(signal);
}
