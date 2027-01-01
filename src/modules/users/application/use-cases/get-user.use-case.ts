import { Result } from "@/shared/domain/result";
import type { UserRepository } from "../../domain/repositories/user.repository";
import type { UserDto } from "../dto/user.dto";

export class GetUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string) {
    if (!id.trim()) return Result.fail({ code: "INVALID_ID" as const, message: "User ID is required." });
    try {
      const user = await this.users.findById(id.trim());
      if (!user) return Result.fail({ code: "NOT_FOUND" as const, message: "User not found." });
      const props = user.props;
      const dto: UserDto = { ...props };
      return Result.ok(dto);
    } catch {
      return Result.fail({ code: "PERSISTENCE_ERROR" as const, message: "User could not be loaded." });
    }
  }
}
