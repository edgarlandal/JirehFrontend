import type { CrmRepository } from "./crm-repository";

/** Application boundary used by the presentation layer. */
export function createCrmUseCases(repository: CrmRepository) {
  return {
    customers: repository.customers.bind(repository),
    customer: repository.customer.bind(repository),
    createCustomer: repository.createCustomer.bind(repository),
    updateCustomer: repository.updateCustomer.bind(repository),
    interactions: repository.interactions.bind(repository),
    createInteraction: repository.createInteraction.bind(repository),
    appointments: repository.appointments.bind(repository),
    createAppointment: repository.createAppointment.bind(repository),
    updateAppointment: repository.updateAppointment.bind(repository),
    tickets: repository.tickets.bind(repository),
    ticket: repository.ticket.bind(repository),
    createTicket: repository.createTicket.bind(repository),
    updateTicket: repository.updateTicket.bind(repository),
    comments: repository.comments.bind(repository),
    createComment: repository.createComment.bind(repository),
    users: repository.users.bind(repository),
  };
}

