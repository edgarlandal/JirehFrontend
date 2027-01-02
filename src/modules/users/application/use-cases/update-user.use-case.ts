import type { UserChanges } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user.repository";

export function buildUpdateUser(users: UserRepository) {
  return (id: string, changes: UserChanges) => users.update(id, changes);
}
