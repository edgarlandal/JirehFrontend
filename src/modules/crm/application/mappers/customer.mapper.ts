import type { Customer } from "../../domain/entities/customer.entity";
import type { CustomerDto } from "../dto/customer.dto";

export const customerMapper = {
  toDto(customer: Customer): CustomerDto {
    const { props } = customer;
    return {
      id: props.id,
      name: props.name,
      customerType: props.customerType,
      status: props.status,
      taxId: props.taxId,
      notes: props.notes,
      assignedToId: props.assignedToId,
      createdById: props.createdById,
      createdAt: props.createdAt.toISOString(),
      updatedAt: props.updatedAt.toISOString(),
    };
  },
};
