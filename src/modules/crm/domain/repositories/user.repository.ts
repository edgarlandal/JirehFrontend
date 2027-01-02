import type { AssignableUser } from "../entities/user";
import type { Page } from "@/shared/domain/page";

export interface UserRepository {
  listAssignable(offset: number, signal?: AbortSignal): Promise<Page<AssignableUser>>;
}
