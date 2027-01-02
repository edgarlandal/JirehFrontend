import type { AuthenticatedUser } from "../entities/authenticated-user";
import type { ProfileInput } from "../profile";
import type { RegistrationInput } from "../registration";

export interface Credentials {
  email: string;
  password: string;
}

export interface SessionRepository {
  /** Returns the signed-in user, renewing the session when it has expired. */
  getCurrentUser(signal?: AbortSignal): Promise<AuthenticatedUser>;
  /** Checks for a usable session without renewing it or leaving the page. */
  hasActiveSession(signal?: AbortSignal): Promise<boolean>;
  signIn(credentials: Credentials): Promise<void>;
  /** `revoked` is false when only this browser's session could be closed. */
  signOut(): Promise<{ revoked: boolean }>;
  register(input: RegistrationInput): Promise<void>;
  updateProfile(input: ProfileInput): Promise<void>;
  /** Also ends the session of this browser. */
  deleteAccount(): Promise<void>;
}
