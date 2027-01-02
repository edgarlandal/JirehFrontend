import type { Page } from "@/shared/domain/page";
import type { User, UserChanges, UserInput } from "../entities/user";

export interface UserRepository {
  list(offset: number, signal?: AbortSignal): Promise<Page<User>>;
  create(data: UserInput): Promise<User>;
  update(id: string, data: UserChanges): Promise<User>;
  /** The API only deletes accounts without history. */
  delete(id: string): Promise<void>;
}
