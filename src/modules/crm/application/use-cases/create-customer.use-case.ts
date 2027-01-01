import { Result } from "@/shared/domain/result";
import { Customer } from "../../domain/entities/customer.entity";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import type { CustomerEventPublisher } from "../ports/customer-event-publisher.port";
import { CustomerCreated } from "../../domain/events/customer-created.event";
import { createCustomerSchema, type CreateCustomerInput } from "../dto/customer.dto";
import { customerMapper } from "../mappers/customer.mapper";

export class CreateCustomerUseCase {
  constructor(private readonly customers: CustomerRepository, private readonly events: CustomerEventPublisher) {}

  async execute(input: CreateCustomerInput) {
    const parsed = createCustomerSchema.safeParse(input);
    if (!parsed.success) return Result.fail({ code: "INVALID_INPUT" as const, message: parsed.error.issues[0]?.message ?? "Invalid customer." });
    const created = Customer.create(parsed.data);
    if (!created.ok) return Result.fail({ code: "INVALID_INPUT" as const, message: created.error.message });
    try {
      await this.customers.save(created.value);
      await this.events.publish(new CustomerCreated(created.value.props.id, created.value.props.name));
      return Result.ok(customerMapper.toDto(created.value));
    } catch {
      return Result.fail({ code: "PERSISTENCE_ERROR" as const, message: "Customer could not be saved." });
    }
  }
}
