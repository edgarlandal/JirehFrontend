import "server-only";
import { usersContainer } from "./infrastructure/users.container";

export type { UserProps, UserRole } from "./domain/user.entity";
export { User } from "./domain/user.entity";
export type { UserDto } from "./application/dto/user.dto";
export const getUser = (id: string) => usersContainer.getUser.execute(id);
