import "server-only";
import { cookies } from "next/headers";
import { backendFetch, isSameOrigin, jsonResponse, unavailableResponse } from "@/lib/api/backend";
import { translateBackendError } from "@/lib/api/backend-error";
import { ACCESS_COOKIE, clearTokens, isTokens, REFRESH_COOKIE, saveTokens } from "@/lib/auth/cookies";
import { parseProfile, type ProfileInput } from "../domain/profile";
import { parseRegistration, type RegistrationInput } from "../domain/registration";

async function errorResponse(response: Response) {
  if (response.status >= 500) return unavailableResponse();
  const { status, ...error } = translateBackendError(response.status, await response.json().catch(() => null));
  return jsonResponse(error, status);
}

export async function handleLogin(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  let credentials: { email?: unknown; password?: unknown };
  try { credentials = await request.json(); } catch { return jsonResponse({ message: "Revisa los datos del formulario." }, 400); }
  if (!credentials || typeof credentials.email !== "string" || typeof credentials.password !== "string" || !credentials.email.trim() || !credentials.password || credentials.email.length > 254 || credentials.password.length > 1024) {
    return jsonResponse({ message: "Ingresa tu correo y contraseña." }, 400);
  }
  try {
    const response = await backendFetch(request, "/auth/login", {
      method: "POST",
      body: new URLSearchParams({ username: credentials.email.trim().toLowerCase(), password: credentials.password }),
    });
    if (!response.ok) {
      const message = response.status === 429 ? "Demasiados intentos. Espera un minuto y vuelve a intentar." : "No pudimos iniciar sesión. Revisa tu correo y contraseña o consulta al administrador.";
      return jsonResponse({ message }, response.status >= 500 ? 503 : response.status);
    }
    const tokens: unknown = await response.json();
    if (!isTokens(tokens)) return unavailableResponse();
    await saveTokens(tokens);
    return jsonResponse({ success: true });
  } catch { return unavailableResponse(); }
}

export async function handleLogout(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  const token = (await cookies()).get(REFRESH_COOKIE)?.value;
  let revoked = true;
  try {
    if (token) {
      const response = await backendFetch(request, "/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: token }),
      });
      revoked = response.ok;
    }
  } catch { revoked = false; }
  finally { await clearTokens(); }
  return jsonResponse({ success: true, revoked });
}

export async function handleRefresh(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  const token = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (!token) return jsonResponse({ message: "Tu sesión terminó. Vuelve a ingresar." }, 401);
  try {
    const response = await backendFetch(request, "/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: token }),
    });
    if (!response.ok) {
      if ([400, 401, 403].includes(response.status)) {
        await clearTokens();
        return jsonResponse({ message: "Tu sesión terminó. Vuelve a ingresar." }, 401);
      }
      return jsonResponse({ message: "No pudimos renovar la sesión. Intenta nuevamente." }, response.status);
    }
    const tokens: unknown = await response.json();
    if (!isTokens(tokens)) return unavailableResponse();
    await saveTokens(tokens);
    return jsonResponse({ success: true });
  } catch { return unavailableResponse(); }
}

export async function handleRegistration(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return jsonResponse({ message: "Revisa los datos del formulario." }, 400); }
  let input: RegistrationInput;
  try { input = parseRegistration(body); } catch (error) {
    return jsonResponse({ message: error instanceof Error ? error.message : "Revisa los datos del formulario." }, 422);
  }
  try {
    const response = await backendFetch(request, "/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (response.ok) return jsonResponse({ success: true }, 201);
    if (response.status === 429) return jsonResponse({ message: "Alcanzaste el límite de registros. Intenta nuevamente en una hora." }, 429);
    return await errorResponse(response);
  } catch { return unavailableResponse(); }
}

export async function handleSession(request: Request) {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return jsonResponse({ message: "Inicia sesión para continuar." }, 401);
  try {
    const response = await backendFetch(request, "/users/me", { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) return jsonResponse({ message: "No pudimos verificar tu sesión." }, response.status === 400 ? 401 : response.status);
    return jsonResponse(await response.json());
  } catch { return unavailableResponse(); }
}

async function changeOwnAccount(request: Request, init: RequestInit) {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return jsonResponse({ message: "Inicia sesión para continuar." }, 401);
  try {
    const response = await backendFetch(request, "/users/me", {
      ...init,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    });
    return response.ok ? jsonResponse({ success: true }) : await errorResponse(response);
  } catch { return unavailableResponse(); }
}

export async function handleProfileUpdate(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return jsonResponse({ message: "Revisa los datos del formulario." }, 400); }
  let input: ProfileInput;
  try { input = parseProfile(body); } catch (error) {
    return jsonResponse({ message: error instanceof Error ? error.message : "Revisa los datos del formulario." }, 422);
  }
  return changeOwnAccount(request, { method: "PATCH", body: JSON.stringify(input) });
}

export async function handleAccountDeletion(request: Request) {
  if (!isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  const response = await changeOwnAccount(request, { method: "DELETE" });
  // Logging out would fail: the API deletes the refresh tokens together with the account.
  if (response.ok) await clearTokens();
  return response;
}
