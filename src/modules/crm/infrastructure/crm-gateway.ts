import "server-only";
import { cookies } from "next/headers";
import { backendFetch, isSameOrigin, jsonResponse, unavailableResponse } from "@/lib/api/backend";
import { translateBackendError } from "@/lib/api/backend-error";
import { ACCESS_COOKIE } from "@/lib/auth/cookies";
import { isAllowedApiPath } from "../application/allowed-api-path";

export async function handleCrmGateway(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await context.params;
  const path = `/${segments.join("/")}`;
  if (!isAllowedApiPath(path, request.method)) return jsonResponse({ message: "Ruta no disponible." }, 404);
  if (request.method !== "GET" && !isSameOrigin(request)) return jsonResponse({ message: "Solicitud no permitida." }, 403);
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return jsonResponse({ message: "Inicia sesión para continuar." }, 401);
  try {
    const response = await backendFetch(request, `${path}${new URL(request.url).search}`, {
      method: request.method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: request.method === "GET" ? undefined : await request.text(),
    });
    if (response.status >= 500) return unavailableResponse();
    if (!response.ok) {
      const { status, ...error } = translateBackendError(response.status, await response.json().catch(() => null));
      return jsonResponse(error, status);
    }
    if (response.status === 204) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    return jsonResponse(await response.json(), response.status);
  } catch { return unavailableResponse(); }
}
