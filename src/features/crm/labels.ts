import type { TicketStatus } from "./domain/types";

export const customerStatuses = {
  PROSPECT: "Prospecto",
  ACTIVE: "Activo",
  INACTIVE: "Archivado",
};
export const customerTypes = { COMPANY: "Empresa", PERSON: "Persona" };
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

// Mirrors the backend's allowed transitions; the API still validates each change.
export const ticketTransitions: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED"],
  IN_PROGRESS: ["WAITING_CUSTOMER", "RESOLVED"],
  WAITING_CUSTOMER: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: ["OPEN"],
};

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function localDateTime() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
