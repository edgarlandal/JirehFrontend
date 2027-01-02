export interface ProfileInput {
  firstname: string;
  lastname: string;
}

/** Keeps only the fields a person can change about themselves. */
export function parseProfile(value: unknown): ProfileInput {
  const input = (value ?? {}) as Record<string, unknown>;
  const firstname = typeof input.firstname === "string" ? input.firstname.trim() : "";
  const lastname = typeof input.lastname === "string" ? input.lastname.trim() : "";
  if (!firstname || !lastname || firstname.length > 255 || lastname.length > 255) throw new Error("Ingresa tu nombre y apellidos, con un máximo de 255 caracteres cada uno.");
  return { firstname, lastname };
}
