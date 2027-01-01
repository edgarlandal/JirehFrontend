import "server-only";
import { crmContainer } from "./infrastructure/crm.container";

export const createCustomer = (input: Parameters<typeof crmContainer.createCustomer.execute>[0]) => crmContainer.createCustomer.execute(input);
export const getCustomer = (id: string) => crmContainer.getCustomer.execute(id);
export const listCustomers = () => crmContainer.listCustomers.execute();
export { createCustomerSchema } from "./application/dto/customer.dto";
export type { CustomerDto, CreateCustomerInput } from "./application/dto/customer.dto";
export type { CustomerStatus, CustomerType } from "./domain/entities/customer.entity";
export type { InteractionChannel } from "./domain/entities/interaction.entity";
export type { AppointmentStatus } from "./domain/entities/appointment.entity";
export type { TicketPriority, TicketStatus } from "./domain/entities/ticket.entity";
export { CustomerForm } from "./presentation/components/customer-form";
export { CustomerTable } from "./presentation/components/customer-table";
export { handleCrmGateway } from "./infrastructure/legacy-crm-gateway";
export { isAllowedApiPath } from "./application/allowed-api-path";
