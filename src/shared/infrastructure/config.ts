export function getDatabaseUrl(): string {
  // The local default lets Next compile without a configured database; database
  // operations still require a running PostgreSQL instance at runtime.
  return process.env.DATABASE_URL ?? "postgres://postgres:postgres@127.0.0.1:5432/jireh";
}
