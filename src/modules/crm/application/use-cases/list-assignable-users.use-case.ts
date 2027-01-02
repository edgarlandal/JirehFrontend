import type { UserRepository } from "../../domain/repositories/user.repository";

export function buildListAssignableUsers(users: UserRepository) {
  return (offset: number, signal?: AbortSignal) => users.listAssignable(offset, signal);
}
