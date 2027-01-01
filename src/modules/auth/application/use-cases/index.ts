import type { SessionRepository } from "../../domain/repositories/session.repository";
import { createGetCurrentUser } from "./get-current-user.use-case";
import { createHasActiveSession } from "./has-active-session.use-case";
import { createRegister } from "./register.use-case";
import { createSignIn } from "./sign-in.use-case";
import { createSignOut } from "./sign-out.use-case";

export function createAuthUseCases(sessions: SessionRepository) {
  return {
    getCurrentUser: createGetCurrentUser(sessions),
    hasActiveSession: createHasActiveSession(sessions),
    signIn: createSignIn(sessions),
    signOut: createSignOut(sessions),
    register: createRegister(sessions),
  };
}

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
