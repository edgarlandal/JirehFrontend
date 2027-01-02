import { request } from "@/lib/api/client";
import type { Page } from "@/shared/domain/page";
import type { User } from "../domain/entities/user";
import type { UserRepository } from "../domain/repositories/user.repository";

const base = "/api/crm/admin";

export const httpUserRepository: UserRepository = {
  list: (offset, signal) =>
    request<Page<User>>(`${base}?limit=20&offset=${offset}`, { signal }),
  create: (data) =>
    request<User>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<User>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: async (id) => {
    await request(`${base}/${id}`, { method: "DELETE" });
  },
};
