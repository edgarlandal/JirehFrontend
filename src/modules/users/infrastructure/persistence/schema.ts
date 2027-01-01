import { boolean, pgTable, text, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  firstname: text("firstname").notNull(),
  lastname: text("lastname").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
});
