import { afterEach, expect, test, vi } from "vitest";
import { isAllowedApiPath } from "@/modules/crm/application/allowed-api-path";
import { crmUseCases } from "@/modules/crm/infrastructure/crm.container";
import { usersUseCases } from "@/modules/users/infrastructure/users.container";

const operations = { ...crmUseCases, ...usersUseCases };

const id = "11111111-1111-4111-8111-111111111111";

afterEach(() => vi.unstubAllGlobals());

test.each([
  ["/customers", ["GET", "POST"]],
  [`/customers/${id}`, ["GET", "PATCH"]],
  [`/customers/${id}/archive`, ["POST"]],
  ["/contacts", ["GET", "POST"]],
  [`/contacts/${id}`, ["PATCH"]],
  [`/contacts/${id}/deactivate`, ["POST"]],
  ["/contacts/deactivate", []],
  ["/services", ["GET", "POST"]],
  [`/services/${id}`, ["PATCH"]],
  [`/services/${id}/deactivate`, ["POST"]],
  ["/interactions", ["GET", "POST"]],
  [`/interactions/${id}`, ["PATCH"]],
  ["/appointments", ["GET", "POST"]],
  [`/appointments/${id}`, ["PATCH"]],
  ["/tickets", ["GET", "POST"]],
  [`/tickets/${id}`, ["GET", "PATCH"]],
  ["/ticket-comments", ["GET", "POST"]],
  [`/ticket-comments/${id}`, ["PATCH"]],
  ["/users/assignable", ["GET"]],
  ["/users", []],
  ["/users/me", []],
  ["/admin", ["GET", "POST"]],
  [`/admin/${id}`, ["PATCH", "DELETE"]],
])("gateway allows only the operations in use on %s", (path, allowed) => {
  const methods = ["GET", "POST", "PATCH", "PUT", "DELETE"];
  expect(methods.filter((method) => isAllowedApiPath(path, method))).toEqual(allowed);
});

test.each([
  ["/auth/register", "POST"],
  [`/contacts/${id}/activate`, "POST"],
  [`/contacts/${id}/deactivate/${id}`, "POST"],
  [`/customers/${id}/reactivate`, "POST"],
  [`/customers/${id}/unknown`, "GET"],
  [`/customers/${id}/${id}`, "GET"],
  [`/customers/${id}/`, "GET"],
  ["/customers/:id", "GET"],
  [`/customers/${id}0`, "GET"],
  ["/customers/not-a-uuid", "GET"],
  ["/customers/", "GET"],
  ["/customers/../auth/login", "POST"],
  ["//evil.example", "GET"],
  ["/constructor", "GET"],
  ["/__proto__", "GET"],
])("gateway rejects %s %s", (path, method) => {
  expect(isAllowedApiPath(path, method)).toBe(false);
});

// Fails when a screen gains an operation that the gateway does not allow.
test("gateway allows every operation the screens use", async () => {
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json({}));
  vi.stubGlobal("fetch", fetchMock);
  const args: { [K in keyof typeof operations]: Parameters<(typeof operations)[K]> } = {
    listCustomers: ["limit=20"],
    getCustomer: [id],
    createCustomer: [{} as never],
    updateCustomer: [{ id } as never, { name: "Cliente" } as never],
    archiveCustomer: [id],
    reactivateCustomer: [{ id } as never],
    listContacts: [`customer_id=${id}`],
    createContact: [{} as never],
    updateContact: [{ id } as never, { firstname: "Ana" }],
    deactivateContact: [id],
    listServices: ["limit=20"],
    createService: [{} as never],
    updateService: [{ id } as never, { name: "Soporte" }],
    deactivateService: [id],
    listInteractions: ["limit=20"],
    updateInteraction: [{ id } as never, { summary: "Nota" }],
    createInteraction: [{} as never],
    listAppointments: ["limit=20"],
    createAppointment: [{} as never],
    updateAppointment: [{ id } as never, { status: "COMPLETED" }],
    listTickets: ["limit=20"],
    getTicket: [id],
    createTicket: [{} as never],
    updateTicket: [{ id } as never, { status: "RESOLVED" }],
    listTicketComments: [id, 0],
    addTicketComment: [{} as never],
    updateTicketComment: [{ id } as never, { body: "Corregido" }],
    listAssignableUsers: [0],
    listUsers: [0],
    createUser: [{} as never],
    updateUser: [id, { role: "user" }],
    deleteUser: [id],
  };
  for (const [name, values] of Object.entries(args))
    await (operations[name as keyof typeof operations] as (...input: unknown[]) => Promise<unknown>)(...values);

  const rejected = fetchMock.mock.calls
    .map(([url, init]) => [new URL(String(url), "http://app.test").pathname.replace("/api/crm", ""), init?.method ?? "GET"] as const)
    .filter(([path, method]) => !isAllowedApiPath(path, method));
  expect(fetchMock).toHaveBeenCalledTimes(Object.keys(args).length);
  expect(rejected).toEqual([]);
});
