export interface TranslatedError {
  status: number;
  message: string;
  /** API names of the fields to correct, such as `assigned_to_id`. */
  fields: string[];
}

const statusMessages: Record<number, string> = {
  400: "Revisa los datos e intenta nuevamente.",
  401: "Tu sesión terminó. Vuelve a ingresar.",
  403: "No tienes permiso para realizar esta acción.",
  404: "No encontramos el registro o ya no tienes acceso a él.",
  409: "El registro cambió o la operación no está permitida en su estado actual.",
  422: "Revisa los datos ingresados e intenta nuevamente.",
  429: "Demasiadas solicitudes. Espera un momento y vuelve a intentar.",
};

/** Exact texts of JirehCRMApi. An unknown one falls back to the message of its status. */
const knownErrors = new Map<string, { message: string; field?: string; status?: number }>([
  // The API answers 400 here; 401 lets the browser close the session.
  ["User inactive o disabled", { message: "Tu sesión terminó. Vuelve a ingresar.", status: 401 }],
  ["Record was modified", { message: "Otra persona modificó este registro." }],
  ["Only the author or an administrator can edit it", { message: "Solo el autor o un administrador puede editar este comentario." }],
  ["Email is registerd", { message: "Ese correo ya está registrado.", field: "email" }],
  ["Reactivate the customer before adding resources", { message: "El cliente está archivado. Reactívalo para crear registros." }],
  ["At least one active administrator must remain", { message: "Debe quedar al menos un administrador activo." }],
  ["User has CRM history and can only be deactivated", { message: "Esta cuenta tiene historial y no se puede eliminar. Un administrador puede desactivarla." }],
  ["Assigned user not found", { message: "No encontramos al responsable. Elige a otra persona.", field: "assigned_to_id" }],
  ["Assigned user must be active", { message: "El responsable ya no está activo. Elige a otra persona.", field: "assigned_to_id" }],
  ["Contact must belong to this customer", { message: "El contacto no pertenece a este cliente.", field: "contact_id" }],
  ["New associations require an active contact", { message: "El contacto está desactivado. Elige otro.", field: "contact_id" }],
  ["New associations require an active service", { message: "El servicio está desactivado. Elige otro.", field: "service_id" }],
  ["ends_at must be after starts_at", { message: "La hora de término debe ser posterior a la hora de inicio.", field: "ends_at" }],
]);

function findKnownError(text: unknown) {
  if (typeof text !== "string") return undefined;
  if (text.startsWith("Cannot transition from "))
    return { message: "El ticket ya cambió de estado. Recarga para ver los estados disponibles." };
  // Pydantic adds this prefix to the errors raised by a validator.
  return knownErrors.get(text.replace(/^Value error, /, ""));
}

/** `"body -> subject"` names the field `subject`; `"body"` alone names none. */
function fieldName(location: unknown) {
  const name = typeof location === "string" ? location.split(" -> ").slice(1).pop() : undefined;
  return name && /^[a-z_]{1,64}$/.test(name) ? name : undefined;
}

function property(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null ? Reflect.get(value, key) : undefined;
}

/** Turns any error body of the API into Spanish, without passing its internal text on. */
export function translateBackendError(status: number, body: unknown): TranslatedError {
  const details = property(body, "details");
  const issues: unknown[] = Array.isArray(details) ? details : [];
  const known = [property(body, "detail"), ...issues.map((issue) => property(issue, "message"))]
    .map(findKnownError)
    .find((error) => error !== undefined);
  const fields = [known?.field, ...issues.map((issue) => fieldName(property(issue, "field")))];
  return {
    status: known?.status ?? status,
    message: known?.message ?? statusMessages[status] ?? "No pudimos completar la solicitud. Intenta nuevamente.",
    fields: [...new Set(fields.filter((field) => field !== undefined))],
  };
}
