import type {
  Appointment, AppointmentInput, AppointmentStatus, Comment, Customer,
  CustomerInput, Interaction, InteractionInput, Page, Ticket, TicketInput,
  TicketStatus, User,
} from "../domain/types";

/** Outbound port implemented by the HTTP adapter. */
export interface CrmRepository {
  customers(query: string, signal?: AbortSignal): Promise<Page<Customer>>;
  customer(id: string, signal?: AbortSignal): Promise<Customer>;
  createCustomer(data: CustomerInput): Promise<Customer>;
  updateCustomer(id: string, data: Partial<CustomerInput>): Promise<Customer>;
  interactions(id: string, offset: number, signal?: AbortSignal): Promise<Page<Interaction>>;
  createInteraction(data: InteractionInput): Promise<Interaction>;
  appointments(id: string, offset: number, signal?: AbortSignal): Promise<Page<Appointment>>;
  createAppointment(data: AppointmentInput): Promise<Appointment>;
  updateAppointment(id: string, status: AppointmentStatus): Promise<Appointment>;
  tickets(id: string, offset: number, signal?: AbortSignal): Promise<Page<Ticket>>;
  ticket(id: string, signal?: AbortSignal): Promise<Ticket>;
  createTicket(data: TicketInput): Promise<Ticket>;
  updateTicket(id: string, status: TicketStatus): Promise<Ticket>;
  comments(id: string, offset: number, signal?: AbortSignal): Promise<Page<Comment>>;
  createComment(ticketId: string, body: string): Promise<Comment>;
  users(offset: number, signal?: AbortSignal): Promise<Page<User>>;
}
