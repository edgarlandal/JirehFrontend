import type { SessionRepository } from "../../domain/repositories/session.repository";

export function createHasActiveSession(sessions: SessionRepository) {
  return (signal?: AbortSignal) => sessions.hasActiveSession(signal);
}
