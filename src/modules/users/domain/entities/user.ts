export interface UserDetails {
  firstname: string;
  lastname: string;
}
/** The API always creates a team member; the role changes afterwards. */
export interface UserInput extends UserDetails {
  email: string;
  password: string;
}
export interface User extends UserDetails {
  id: string;
  email: string;
  role: "admin" | "user";
  is_active: boolean;
  last_login_at: string | null;
}
export type UserChanges = Partial<UserDetails & Pick<User, "role" | "is_active">>;
