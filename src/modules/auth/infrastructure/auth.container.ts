import { createAuthUseCases } from "../application/use-cases";
import { httpSessionRepository } from "./http-session.repository";

export const authUseCases = createAuthUseCases(httpSessionRepository);
