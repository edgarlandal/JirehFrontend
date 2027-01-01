import { eq } from "drizzle-orm";
import { db } from "@/shared/infrastructure/db";
import { User } from "../../domain/user.entity";
import type { UserRepository } from "../../domain/repositories/user.repository";
import { users } from "./schema";

export class DrizzleUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!row) return null;
    const result = User.create({
      id: row.id,
      firstname: row.firstname,
      lastname: row.lastname,
      email: row.email,
      role: row.role === "admin" ? "admin" : "user",
      isActive: row.isActive,
    });
    if (!result.ok) throw result.error;
    return result.value;
  }
}
