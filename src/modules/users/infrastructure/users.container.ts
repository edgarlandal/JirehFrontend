import { createUsersUseCases } from "../application/use-cases";
import { httpUserRepository } from "./http-user.repository";

export const usersUseCases = createUsersUseCases(httpUserRepository);
