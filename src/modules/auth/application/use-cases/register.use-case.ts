import { parseRegistration } from "../../domain/registration";
import type { SessionRepository } from "../../domain/repositories/session.repository";

export function createRegister(sessions: SessionRepository) {
  return async (input: unknown) => sessions.register(parseRegistration(input));
}
