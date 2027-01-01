import type { User } from "../entities/user";
import type { Page } from "../entities/record";

export interface UserRepository {
  /** Only administrators may list the team. */
  list(offset: number, signal?: AbortSignal): Promise<Page<User>>;
}
