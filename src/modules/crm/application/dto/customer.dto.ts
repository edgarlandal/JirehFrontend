import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().trim().min(1).max(255),
  customerType: z.enum(["PERSON", "COMPANY"]),
  status: z.enum(["PROSPECT", "ACTIVE", "INACTIVE"]).default("PROSPECT"),
  taxId: z.string().trim().nullable().default(null),
  notes: z.string().trim().nullable().default(null),
  assignedToId: z.string().trim().nullable().default(null),
  createdById: z.string().trim().min(1),
});

export type CreateCustomerInput = z.input<typeof createCustomerSchema>;

export interface CustomerDto {
  id: string;
  name: string;
  customerType: "PERSON" | "COMPANY";
  status: "PROSPECT" | "ACTIVE" | "INACTIVE";
  taxId: string | null;
  notes: string | null;
  assignedToId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}
