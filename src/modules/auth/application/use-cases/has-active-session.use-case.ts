import type { SessionRepository } from "../../domain/repositories/session.repository";

export function buildHasActiveSession(sessions: SessionRepository) {
  return (signal?: AbortSignal) => sessions.hasActiveSession(signal);
}
