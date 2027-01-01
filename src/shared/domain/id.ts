export class Id {
  private constructor(readonly value: string) {}

  static create(value: string): Id {
    const normalized = value.trim();
    if (!normalized) throw new Error("An identifier cannot be empty.");
    return new Id(normalized);
  }

  static generate(): Id {
    return new Id(crypto.randomUUID());
  }

  equals(other: Id): boolean {
    return this.value === other.value;
  }
}
