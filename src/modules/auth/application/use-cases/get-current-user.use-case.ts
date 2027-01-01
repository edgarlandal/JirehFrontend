import type { SessionRepository } from "../../domain/repositories/session.repository";

export function createGetCurrentUser(sessions: SessionRepository) {
  return (signal?: AbortSignal) => sessions.getCurrentUser(signal);
}
