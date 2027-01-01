import "server-only";
import { cookies } from "next/headers";

export const ACCESS_COOKIE = "jireh_access";
export const REFRESH_COOKIE = "jireh_refresh";

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

export function isTokens(value: unknown): value is Tokens {
  return (
    typeof value === "object" &&
    value !== null &&
    "access_token" in value &&
    typeof value.access_token === "string" &&
    "refresh_token" in value &&
    typeof value.refresh_token === "string"
  );
}

export async function saveTokens(tokens: Tokens) {
  const store = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  // Session cookies: the backend is the authority on token expiration.
  store.set(ACCESS_COOKIE, tokens.access_token, options);
  store.set(REFRESH_COOKIE, tokens.refresh_token, options);
}

export async function clearTokens() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
