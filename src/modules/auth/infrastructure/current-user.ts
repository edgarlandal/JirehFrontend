import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE } from "@/lib/auth/cookies";
import { backendFetch } from "@/lib/api/backend";
import type { AuthenticatedUser } from "../domain/authenticated-user";

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  const response = await backendFetch("/users/me", { headers: { Authorization: `Bearer ${token}` } });
  if (response.status >= 500) throw new Error("Authentication service is unavailable.");
  if (!response.ok) return null;
  const user: unknown = await response.json();
  if (!user || typeof user !== "object" || !("id" in user) || typeof user.id !== "string") return null;
  const record = user as Record<string, unknown>;
  if (typeof record.firstname !== "string" || typeof record.lastname !== "string" || typeof record.email !== "string") return null;
  if (record.is_active === false) return null;
  return {
    id: user.id,
    firstname: record.firstname,
    lastname: record.lastname,
    email: record.email,
    role: record.role === "admin" ? "admin" : "user",
    is_active: record.is_active !== false,
  };
}
