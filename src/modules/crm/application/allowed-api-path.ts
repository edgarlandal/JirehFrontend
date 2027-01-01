const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Only the operations the screens use. FastAPI still authorizes each one. */
const resources = new Map<string, { collection: string[]; record: string[] }>([
  ["customers", { collection: ["GET", "POST"], record: ["GET", "PATCH"] }],
  ["interactions", { collection: ["GET", "POST"], record: [] }],
  ["appointments", { collection: ["GET", "POST"], record: ["PATCH"] }],
  ["tickets", { collection: ["GET", "POST"], record: ["GET", "PATCH"] }],
  ["ticket-comments", { collection: ["GET", "POST"], record: [] }],
  ["admin", { collection: ["GET"], record: [] }],
]);

export function isAllowedApiPath(path: string, method: string) {
  const [root, resource, id, ...rest] = path.split("/");
  const allowed = resources.get(resource ?? "");
  if (root !== "" || !allowed || rest.length > 0) return false;
  if (id === undefined) return allowed.collection.includes(method);
  return uuid.test(id) && allowed.record.includes(method);
}
