import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";

export type InteractionChannel = "CALL" | "EMAIL" | "WHATSAPP" | "MEETING" | "NOTE";
export interface InteractionProps {
  id: string;
  customerId: string;
  channel: InteractionChannel;
  summary: string;
  occurredAt: Date;
  createdById: string;
}

export class Interaction extends Entity {
  private constructor(readonly props: InteractionProps) { super(Id.create(props.id)); }

  static create(input: InteractionProps) {
    const summary = input.summary.trim();
    if (!input.customerId.trim() || !input.createdById.trim() || !summary || !Number.isFinite(input.occurredAt.getTime())) {
      return Result.fail<Error>(new Error("Customer, author, summary, and a valid occurrence date are required."));
    }
    return Result.ok(new Interaction({ ...input, summary }));
  }
}
