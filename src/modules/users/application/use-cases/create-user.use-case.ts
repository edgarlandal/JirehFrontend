import type { UserInput } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user.repository";

export function buildCreateUser(users: UserRepository) {
  return (data: UserInput) => users.create(data);
}
