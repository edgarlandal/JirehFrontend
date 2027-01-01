const resources = "customers|interactions|appointments|tickets|ticket-comments";
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const collection = new RegExp(`^/(${resources})$`);
const record = new RegExp(`^/(${resources})/${uuid}$`, "i");

export function isAllowedApiPath(path: string, method: string) {
  if (path === "/admin") return method === "GET";
  if (collection.test(path)) return method === "GET" || method === "POST";
  if (record.test(path)) return method === "GET" || method === "PATCH";
  return method === "POST" && new RegExp(`^/customers/${uuid}/archive$`, "i").test(path);
}
