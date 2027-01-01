import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getDatabaseUrl } from "./config";

const globalPool = globalThis as typeof globalThis & { postgresPool?: Pool };
const pool = globalPool.postgresPool ?? new Pool({ connectionString: getDatabaseUrl() });
if (process.env.NODE_ENV !== "production") globalPool.postgresPool = pool;

export const db = drizzle(pool);
