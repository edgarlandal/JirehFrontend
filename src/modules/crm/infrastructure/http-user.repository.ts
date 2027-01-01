import { request } from "@/lib/api/client";
import type { User } from "../domain/entities/user";
import type { Page } from "../domain/entities/record";
import type { UserRepository } from "../domain/repositories/user.repository";

const base = "/api/crm/admin";

export const httpUserRepository: UserRepository = {
  list: (offset, signal) =>
    request<Page<User>>(`${base}?limit=100&offset=${offset}`, { signal }),
};
