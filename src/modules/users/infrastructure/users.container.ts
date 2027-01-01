import "server-only";
import { DrizzleUserRepository } from "./persistence/drizzle-user.repository";
import { GetUserUseCase } from "../application/use-cases/get-user.use-case";

const users = new DrizzleUserRepository();

export const usersContainer = {
  getUser: new GetUserUseCase(users),
};
