import "server-only";

export async function backendFetch(path: string, init: RequestInit = {}) {
  const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

  return fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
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
