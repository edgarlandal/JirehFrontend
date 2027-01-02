import { request } from "@/lib/api/client";
import type { AssignableUser } from "../domain/entities/user";
import type { Page } from "../domain/entities/record";
import type { UserRepository } from "../domain/repositories/user.repository";

const base = "/api/crm/users";

export const httpUserRepository: UserRepository = {
  listAssignable: (offset, signal) =>
    request<Page<AssignableUser>>(`${base}/assignable?limit=100&offset=${offset}`, { signal }),
};
