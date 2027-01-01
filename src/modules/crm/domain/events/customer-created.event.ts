import type { DomainEvent } from "@/shared/domain/domain-event";

export class CustomerCreated implements DomainEvent {
  readonly eventName = "crm.customer-created";
  readonly occurredAt = new Date();
  constructor(readonly customerId: string, readonly name: string) {}
}
