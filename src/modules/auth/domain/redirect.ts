const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const applicationPaths = new RegExp(`^/(?:agenda|tickets|servicios|usuarios|perfil|clientes(?:/nuevo|/${uuid}(?:/tickets/${uuid})?)?)/?$`, "i");

export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || /[\\\r\n]/.test(value)) return "/clientes";
  try {
    const url = new URL(value, "https://jireh.local");
    if (url.origin !== "https://jireh.local" || !applicationPaths.test(url.pathname)) return "/clientes";
    return url.pathname + url.search;
  } catch {
    return "/clientes";
  }
}
