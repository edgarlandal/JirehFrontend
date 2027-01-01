import type { DomainEvent } from "@/shared/domain/domain-event";

export interface CustomerEventPublisher {
  publish(event: DomainEvent): Promise<void>;
}
