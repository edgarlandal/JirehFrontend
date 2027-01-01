import { eq, asc } from "drizzle-orm";
import { db } from "@/shared/infrastructure/db";
import type { CustomerRepository } from "../../domain/repositories/customer.repository";
import { Customer, type CustomerProps } from "../../domain/entities/customer.entity";
import { customers } from "./schema";

function toEntity(row: typeof customers.$inferSelect): Customer {
  const result = Customer.create({
    id: row.id,
    name: row.name,
    customerType: row.customerType as CustomerProps["customerType"],
    status: row.status as CustomerProps["status"],
    taxId: row.taxId,
    notes: row.notes,
    assignedToId: row.assignedToId,
    createdById: row.createdById,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
  if (!result.ok) throw result.error;
  return result.value;
}

export class DrizzleCustomerRepository implements CustomerRepository {
  async save(customer: Customer): Promise<void> {
    const { props } = customer;
    await db.insert(customers).values({
      id: props.id,
      name: props.name,
      customerType: props.customerType,
      status: props.status,
      taxId: props.taxId,
      notes: props.notes,
      assignedToId: props.assignedToId,
      createdById: props.createdById,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    }).onConflictDoUpdate({
      target: customers.id,
      set: { name: props.name, customerType: props.customerType, status: props.status, taxId: props.taxId, notes: props.notes, assignedToId: props.assignedToId, updatedAt: props.updatedAt },
    });
  }

  async findById(id: string): Promise<Customer | null> {
    const [row] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
    return row ? toEntity(row) : null;
  }

  async findAll(): Promise<Customer[]> {
    const rows = await db.select().from(customers).orderBy(asc(customers.createdAt));
    return rows.map(toEntity);
  }
}
