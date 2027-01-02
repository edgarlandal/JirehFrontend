import "server-only";
import { isIP } from "node:net";

/** The visitor's address for the API rate limit. Only the header our own proxy overwrites is trusted. */
function clientAddress(incoming: Request) {
  const header = process.env.TRUSTED_IP_HEADER;
  const address = header ? incoming.headers.get(header) : null;
  return address && isIP(address) ? address : null;
}

export async function backendFetch(incoming: Request, path: string, init: RequestInit = {}) {
  const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
  const headers = new Headers(init.headers);
  const address = clientAddress(incoming);
  if (address) headers.set("X-Forwarded-For", address);

  return fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
}

export function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function unavailableResponse() {
  return jsonResponse(
    {
      message:
        "No pudimos conectar con el servidor. Intenta de nuevo en unos momentos.",
    },
    503,
  );
}

export function isSameOrigin(request: Request) {
  try {
    const origin = new URL(request.headers.get("origin") ?? "");
    if (!["http:", "https:"].includes(origin.protocol)) return false;
    if (process.env.APP_ORIGIN)
      return origin.origin === new URL(process.env.APP_ORIGIN).origin;
    // Next may normalize request.url to localhost; Host preserves the public host.
    return origin.host === request.headers.get("host");
  } catch {
    return false;
  }
}
