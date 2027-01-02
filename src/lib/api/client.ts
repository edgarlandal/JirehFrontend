import { safeReturnPath } from "@/lib/auth/redirect";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** API names of the fields the user has to correct. */
    public readonly fields: string[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      data?.message ??
        "No pudimos completar la solicitud. Intenta nuevamente.",
      response.status,
      data?.fields,
    );
  }
  return data as T;
}

function send(path: string, init: RequestInit = {}) {
  return fetch(path, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init.headers },
  });
}

export async function withSessionLock<T>(action: () => Promise<T>): Promise<T> {
  // The browser lock prevents different tabs from rotating the same refresh token.
  if (navigator.locks) return navigator.locks.request("jireh-session", action);
  return action();
}

let refreshPromise: Promise<void> | null = null;

function renewSession() {
  refreshPromise ??= withSessionLock(async () => {
    const session = await send("/api/auth/session");
    if (session.ok) return;
    if (session.status !== 401) await readResponse(session);
    await readResponse(await send("/api/auth/refresh", { method: "POST" }));
  }).finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  try {
    let response = await send(path, init);
    if (response.status === 401) {
      try {
        await renewSession();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401)
          redirectToLogin();
        throw error;
      }
      response = await send(path, init);
    }
    if (response.status === 401) redirectToLogin();
    return await readResponse<T>(response);
  } catch (error) {
    if (
      error instanceof ApiError ||
      (error instanceof DOMException && error.name === "AbortError")
    )
      throw error;
    throw new ApiError(
      "No pudimos conectar. Comprueba tu conexión e intenta nuevamente.",
      0,
    );
  }
}

/** For visitors without a session: a 401 is an answer, so it neither renews nor redirects. */
export async function publicRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  try {
    return await readResponse<T>(await send(path, init));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("No pudimos conectar. Intenta nuevamente.", 0);
  }
}

function redirectToLogin() {
  const next = safeReturnPath(
    window.location.pathname + window.location.search,
  );
  window.location.replace(`/login?expired=1&next=${encodeURIComponent(next)}`);
}
