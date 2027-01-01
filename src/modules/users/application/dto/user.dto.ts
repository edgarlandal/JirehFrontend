import type { UserRole } from "../../domain/user.entity";

export interface UserDto {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
