// Browser-safe entry point. Server code is exported from "./index".
export type { Appointment, AppointmentStatus } from "./domain/entities/appointment";
export type { Customer, CustomerInput } from "./domain/entities/customer";
export type { Channel } from "./domain/entities/interaction";
export { ticketTransitions } from "./domain/entities/ticket";
export type { Priority, TicketStatus } from "./domain/entities/ticket";
export type { User } from "./domain/entities/user";
export { crmUseCases } from "./infrastructure/crm.container";
export { CrmProvider, useCrm } from "./presentation/hooks/use-crm";
