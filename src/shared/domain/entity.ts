import { Id } from "./id";

export abstract class Entity {
  protected constructor(readonly id: Id) {}
}
