import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";

export type AppointmentStatus = "SCHEDULED" | "CONFIRMED" | "COMPLETED" | "CANCELED";
export interface AppointmentProps {
  id: string;
  customerId: string;
  assignedToId: string;
  title: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
  location: string | null;
  status: AppointmentStatus;
  createdById: string;
}

export class Appointment extends Entity {
  private constructor(readonly props: AppointmentProps) { super(Id.create(props.id)); }

  static create(input: AppointmentProps) {
    if (!input.customerId.trim() || !input.assignedToId.trim() || !input.createdById.trim() || !input.title.trim()) {
      return Result.fail<Error>(new Error("Customer, assignee, title, and creator are required."));
    }
    if (!Number.isFinite(input.startsAt.getTime()) || !Number.isFinite(input.endsAt.getTime()) || input.endsAt <= input.startsAt) {
      return Result.fail<Error>(new Error("Appointment end time must be after its start time."));
    }
    return Result.ok(new Appointment({ ...input, title: input.title.trim() }));
  }

  changeStatus(status: AppointmentStatus) {
    if (this.props.status === "COMPLETED" || this.props.status === "CANCELED") {
      return Result.fail<Error>(new Error("A finished appointment cannot change status."));
    }
    return Result.ok(new Appointment({ ...this.props, id: this.id.value, status }));
  }
}
