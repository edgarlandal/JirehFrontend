/** Statuses a form can set; archiving is a separate action. */
export const openCustomerStatuses = { PROSPECT: "Prospecto", ACTIVE: "Activo" };
export const customerStatuses = {
  ...openCustomerStatuses,
  INACTIVE: "Archivado",
};
export const customerTypes = { COMPANY: "Empresa", PERSON: "Persona" };
export const activeStates = { true: "Activos", false: "Desactivados" };
export const channels = {
  CALL: "Llamada",
  EMAIL: "Correo",
  WHATSAPP: "WhatsApp",
  MEETING: "Reunión",
  NOTE: "Nota",
};
export const appointmentStatuses = {
  SCHEDULED: "Programada",
  CONFIRMED: "Confirmada",
  COMPLETED: "Completada",
  CANCELED: "Cancelada",
};
export const ticketStatuses = {
  OPEN: "Abierto",
  IN_PROGRESS: "En progreso",
  WAITING_CUSTOMER: "En espera del cliente",
  RESOLVED: "Resuelto",
  CLOSED: "Cerrado",
};
export const priorities = {
  LOW: "Baja",
  NORMAL: "Normal",
  HIGH: "Alta",
  URGENT: "Urgente",
};

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

/** Value of a `datetime-local` control, which has no seconds. */
export function localDateTime(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function contactName(contact: { firstname: string; lastname: string | null }) {
  return [contact.firstname, contact.lastname].filter(Boolean).join(" ");
}

export function memberName(name: string, isSelf: boolean) {
  return isSelf ? `${name} (tú)` : name;
}
