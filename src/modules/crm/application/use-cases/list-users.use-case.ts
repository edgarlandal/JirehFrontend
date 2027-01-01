import type { UserRepository } from "../../domain/repositories/user.repository";

export function buildListUsers(users: UserRepository) {
  return (offset: number, signal?: AbortSignal) => users.list(offset, signal);
}
