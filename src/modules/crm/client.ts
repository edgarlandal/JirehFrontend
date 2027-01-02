// Browser-safe entry point. Server code is exported from "./index".
export { crmUseCases } from "./infrastructure/crm.container";
export { Agenda } from "./presentation/components/agenda";
export { CustomerDetail } from "./presentation/components/customer-detail";
export { CustomerForm } from "./presentation/components/customer-form";
export { CustomerList } from "./presentation/components/customer-list";
export { ServiceList } from "./presentation/components/service-list";
export { TicketDetail } from "./presentation/components/ticket-detail";
export { TicketInbox } from "./presentation/components/ticket-inbox";
export { CrmProvider } from "./presentation/hooks/use-crm";
