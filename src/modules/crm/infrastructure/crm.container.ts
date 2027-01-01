import { createCrmUseCases } from "../application/use-cases";
import { httpAppointmentRepository } from "./http-appointment.repository";
import { httpCustomerRepository } from "./http-customer.repository";
import { httpInteractionRepository } from "./http-interaction.repository";
import { httpTicketRepository } from "./http-ticket.repository";
import { httpTicketCommentRepository } from "./http-ticket-comment.repository";
import { httpUserRepository } from "./http-user.repository";

export const crmUseCases = createCrmUseCases({
  customers: httpCustomerRepository,
  interactions: httpInteractionRepository,
  appointments: httpAppointmentRepository,
  tickets: httpTicketRepository,
  comments: httpTicketCommentRepository,
  users: httpUserRepository,
});
