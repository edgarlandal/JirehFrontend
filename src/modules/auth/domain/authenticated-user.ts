export interface AuthenticatedUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: "admin" | "user";
  is_active: boolean;
}
