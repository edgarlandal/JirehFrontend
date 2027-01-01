import type { SessionRepository } from "../../domain/repositories/session.repository";
import { buildGetCurrentUser } from "./get-current-user.use-case";
import { buildHasActiveSession } from "./has-active-session.use-case";
import { buildRegister } from "./register.use-case";
import { buildSignIn } from "./sign-in.use-case";
import { buildSignOut } from "./sign-out.use-case";

export function createAuthUseCases(sessions: SessionRepository) {
  return {
    getCurrentUser: buildGetCurrentUser(sessions),
    hasActiveSession: buildHasActiveSession(sessions),
    signIn: buildSignIn(sessions),
    signOut: buildSignOut(sessions),
    register: buildRegister(sessions),
  };
}

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
