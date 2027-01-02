import { parseProfile } from "../../domain/profile";
import type { SessionRepository } from "../../domain/repositories/session.repository";

export function buildUpdateProfile(sessions: SessionRepository) {
  return async (input: unknown) => sessions.updateProfile(parseProfile(input));
}
