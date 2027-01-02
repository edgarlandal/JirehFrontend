import { createCrmUseCases } from "../application/use-cases";
import { httpAppointmentRepository } from "./http-appointment.repository";
import { httpContactRepository } from "./http-contact.repository";
import { httpCustomerRepository } from "./http-customer.repository";
import { httpInteractionRepository } from "./http-interaction.repository";
import { httpServiceRepository } from "./http-service.repository";
import { httpTicketRepository } from "./http-ticket.repository";
import { httpTicketCommentRepository } from "./http-ticket-comment.repository";
import { httpUserRepository } from "./http-user.repository";

export const crmUseCases = createCrmUseCases({
  customers: httpCustomerRepository,
  contacts: httpContactRepository,
  services: httpServiceRepository,
  interactions: httpInteractionRepository,
  appointments: httpAppointmentRepository,
  tickets: httpTicketRepository,
  comments: httpTicketCommentRepository,
  users: httpUserRepository,
});
