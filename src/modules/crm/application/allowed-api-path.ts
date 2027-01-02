const uuidSegment = /(?<=\/)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\/|$)/gi;

/** Only the operations the screens use. FastAPI still authorizes each one. */
const routes = new Map<string, string[]>([
  ["/customers", ["GET", "POST"]],
  ["/customers/:id", ["GET", "PATCH"]],
  ["/customers/:id/archive", ["POST"]],
  ["/contacts", ["GET", "POST"]],
  ["/contacts/:id", ["PATCH"]],
  ["/contacts/:id/deactivate", ["POST"]],
  ["/services", ["GET", "POST"]],
  ["/services/:id", ["PATCH"]],
  ["/services/:id/deactivate", ["POST"]],
  ["/interactions", ["GET", "POST"]],
  ["/interactions/:id", ["PATCH"]],
  ["/appointments", ["GET", "POST"]],
  ["/appointments/:id", ["PATCH"]],
  ["/tickets", ["GET", "POST"]],
  ["/tickets/:id", ["GET", "PATCH"]],
  ["/ticket-comments", ["GET", "POST"]],
  ["/ticket-comments/:id", ["PATCH"]],
  ["/users/assignable", ["GET"]],
  ["/admin", ["GET", "POST"]],
  ["/admin/:id", ["PATCH", "DELETE"]],
]);

export function isAllowedApiPath(path: string, method: string) {
  // A literal ":id" would match the table without being a record.
  if (path.includes(":")) return false;
  return routes.get(path.replace(uuidSegment, ":id"))?.includes(method) ?? false;
}
