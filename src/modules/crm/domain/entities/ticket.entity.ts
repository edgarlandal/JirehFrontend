import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_CUSTOMER" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
export interface TicketProps {
  id: string;
  customerId: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedToId: string | null;
  createdById: string;
}

const transitions: Record<TicketStatus, readonly TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED"],
  IN_PROGRESS: ["WAITING_CUSTOMER", "RESOLVED"],
  WAITING_CUSTOMER: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: ["OPEN"],
};

export class Ticket extends Entity {
  private constructor(readonly props: TicketProps) { super(Id.create(props.id)); }

  static create(input: TicketProps) {
    if (!input.customerId.trim() || !input.createdById.trim() || !input.subject.trim() || !input.description.trim()) {
      return Result.fail<Error>(new Error("Customer, creator, subject, and description are required."));
    }
    return Result.ok(new Ticket({ ...input, subject: input.subject.trim(), description: input.description.trim() }));
  }

  changeStatus(status: TicketStatus) {
    if (!transitions[this.props.status].includes(status)) {
      return Result.fail<Error>(new Error(`Ticket cannot move from ${this.props.status} to ${status}.`));
    }
    return Result.ok(new Ticket({ ...this.props, id: this.id.value, status }));
  }
}

export function allowedTicketTransitions(status: TicketStatus): readonly TicketStatus[] {
  return transitions[status];
}
