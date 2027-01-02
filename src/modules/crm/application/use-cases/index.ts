import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import type { ContactRepository } from "../../domain/repositories/contact.repository";
import type { ServiceRepository } from "../../domain/repositories/service.repository";
import type { InteractionRepository } from "../../domain/repositories/interaction.repository";
import type { AppointmentRepository } from "../../domain/repositories/appointment.repository";
import type { TicketRepository } from "../../domain/repositories/ticket.repository";
import type { TicketCommentRepository } from "../../domain/repositories/ticket-comment.repository";
import type { UserRepository } from "../../domain/repositories/user.repository";
import { buildAddTicketComment } from "./add-ticket-comment.use-case";
import { buildArchiveCustomer } from "./archive-customer.use-case";
import { buildCreateAppointment } from "./create-appointment.use-case";
import { buildCreateContact } from "./create-contact.use-case";
import { buildCreateCustomer } from "./create-customer.use-case";
import { buildCreateInteraction } from "./create-interaction.use-case";
import { buildCreateService } from "./create-service.use-case";
import { buildCreateTicket } from "./create-ticket.use-case";
import { buildDeactivateContact } from "./deactivate-contact.use-case";
import { buildDeactivateService } from "./deactivate-service.use-case";
import { buildGetCustomer } from "./get-customer.use-case";
import { buildGetTicket } from "./get-ticket.use-case";
import { buildListAssignableUsers } from "./list-assignable-users.use-case";
import { buildListAppointments } from "./list-appointments.use-case";
import { buildListContacts } from "./list-contacts.use-case";
import { buildListCustomers } from "./list-customers.use-case";
import { buildListInteractions } from "./list-interactions.use-case";
import { buildListServices } from "./list-services.use-case";
import { buildListTicketComments } from "./list-ticket-comments.use-case";
import { buildListTickets } from "./list-tickets.use-case";
import { buildReactivateCustomer } from "./reactivate-customer.use-case";
import { buildUpdateAppointment } from "./update-appointment.use-case";
import { buildUpdateContact } from "./update-contact.use-case";
import { buildUpdateCustomer } from "./update-customer.use-case";
import { buildUpdateInteraction } from "./update-interaction.use-case";
import { buildUpdateService } from "./update-service.use-case";
import { buildUpdateTicket } from "./update-ticket.use-case";
import { buildUpdateTicketComment } from "./update-ticket-comment.use-case";

export interface CrmRepositories {
  customers: CustomerRepository;
  contacts: ContactRepository;
  services: ServiceRepository;
  interactions: InteractionRepository;
  appointments: AppointmentRepository;
  tickets: TicketRepository;
  comments: TicketCommentRepository;
  users: UserRepository;
}

export function createCrmUseCases(repositories: CrmRepositories) {
  return {
    listCustomers: buildListCustomers(repositories.customers),
    getCustomer: buildGetCustomer(repositories.customers),
    createCustomer: buildCreateCustomer(repositories.customers),
    updateCustomer: buildUpdateCustomer(repositories.customers),
    archiveCustomer: buildArchiveCustomer(repositories.customers),
    reactivateCustomer: buildReactivateCustomer(repositories.customers),
    listContacts: buildListContacts(repositories.contacts),
    createContact: buildCreateContact(repositories.contacts),
    updateContact: buildUpdateContact(repositories.contacts),
    deactivateContact: buildDeactivateContact(repositories.contacts),
    listServices: buildListServices(repositories.services),
    createService: buildCreateService(repositories.services),
    updateService: buildUpdateService(repositories.services),
    deactivateService: buildDeactivateService(repositories.services),
    listInteractions: buildListInteractions(repositories.interactions),
    createInteraction: buildCreateInteraction(repositories.interactions),
    updateInteraction: buildUpdateInteraction(repositories.interactions),
    listAppointments: buildListAppointments(repositories.appointments),
    createAppointment: buildCreateAppointment(repositories.appointments),
    updateAppointment: buildUpdateAppointment(repositories.appointments),
    listTickets: buildListTickets(repositories.tickets),
    getTicket: buildGetTicket(repositories.tickets),
    createTicket: buildCreateTicket(repositories.tickets),
    updateTicket: buildUpdateTicket(repositories.tickets),
    listTicketComments: buildListTicketComments(repositories.comments),
    addTicketComment: buildAddTicketComment(repositories.comments),
    updateTicketComment: buildUpdateTicketComment(repositories.comments),
    listAssignableUsers: buildListAssignableUsers(repositories.users),
  };
}

export type CrmUseCases = ReturnType<typeof createCrmUseCases>;
