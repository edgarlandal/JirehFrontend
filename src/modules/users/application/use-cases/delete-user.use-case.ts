import type { UserRepository } from "../../domain/repositories/user.repository";

export function buildDeleteUser(users: UserRepository) {
  return (id: string) => users.delete(id);
}
