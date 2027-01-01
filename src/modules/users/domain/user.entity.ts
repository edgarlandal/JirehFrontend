import { Id } from "@/shared/domain/id";
import { Result } from "@/shared/domain/result";
import { Entity } from "@/shared/domain/entity";

export type UserRole = "admin" | "user";

export interface UserProps {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export class User extends Entity {
  private constructor(readonly props: UserProps) { super(Id.create(props.id)); }

  static create(input: UserProps) {
    const firstname = input.firstname.trim();
    const lastname = input.lastname.trim();
    const email = input.email.trim().toLowerCase();
    if (!firstname || !lastname || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Result.fail<Error>(new Error("A valid user name and email are required."));
    }
    return Result.ok(new User({ ...input, firstname, lastname, email }));
  }
}
