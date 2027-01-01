import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";
import { CustomerName } from "../value-objects/customer-name.vo";
import { InvalidCustomerError } from "../errors/customer.errors";

export type CustomerStatus = "PROSPECT" | "ACTIVE" | "INACTIVE";
export type CustomerType = "PERSON" | "COMPANY";

export interface CustomerProps {
  id: string;
  name: string;
  customerType: CustomerType;
  status: CustomerStatus;
  taxId: string | null;
  notes: string | null;
  assignedToId: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Customer extends Entity {
  private constructor(readonly props: CustomerProps) {
    super(Id.create(props.id));
  }

  static create(input: Omit<CustomerProps, "id" | "createdAt" | "updatedAt"> & { id?: string; createdAt?: Date; updatedAt?: Date }) {
    const name = CustomerName.create(input.name);
    if (!name.ok) return Result.fail<InvalidCustomerError>(name.error);
    if (!input.createdById.trim()) return Result.fail<InvalidCustomerError>(new InvalidCustomerError("Creator ID is required."));
    const now = new Date();
    return Result.ok(new Customer({
      ...input,
      id: Id.create(input.id ?? crypto.randomUUID()).value,
      name: name.value.value,
      taxId: input.taxId?.trim() || null,
      notes: input.notes?.trim() || null,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now,
    }));
  }

  update(input: Partial<Pick<CustomerProps, "name" | "customerType" | "status" | "taxId" | "notes" | "assignedToId">>) {
    const name = CustomerName.create(input.name ?? this.props.name);
    if (!name.ok) return Result.fail<InvalidCustomerError>(name.error);
    return Result.ok(new Customer({
      ...this.props,
      ...input,
      name: name.value.value,
      taxId: input.taxId === undefined ? this.props.taxId : input.taxId?.trim() || null,
      notes: input.notes === undefined ? this.props.notes : input.notes?.trim() || null,
      updatedAt: new Date(),
    }));
  }
}
