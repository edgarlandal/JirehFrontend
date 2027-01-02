import type { UserRepository } from "../../domain/repositories/user.repository";
import { buildCreateUser } from "./create-user.use-case";
import { buildDeleteUser } from "./delete-user.use-case";
import { buildListUsers } from "./list-users.use-case";
import { buildUpdateUser } from "./update-user.use-case";

export function createUsersUseCases(users: UserRepository) {
  return {
    listUsers: buildListUsers(users),
    createUser: buildCreateUser(users),
    updateUser: buildUpdateUser(users),
    deleteUser: buildDeleteUser(users),
  };
}

export type UsersUseCases = ReturnType<typeof createUsersUseCases>;
