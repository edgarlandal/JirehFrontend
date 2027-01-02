import type { AssignableUser } from "../entities/user";
import type { Page } from "../entities/record";

export interface UserRepository {
  listAssignable(offset: number, signal?: AbortSignal): Promise<Page<AssignableUser>>;
}
