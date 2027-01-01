export interface RegistrationInput {
  email: string;
  firstname: string;
  lastname: string;
  password: string;
}

export function parseRegistration(value: unknown): RegistrationInput {
  if (!value || typeof value !== "object") throw new Error("Completa los datos para crear tu cuenta.");
  const input = value as Record<string, unknown>;
  if (typeof input.email !== "string" || typeof input.firstname !== "string" || typeof input.lastname !== "string" || typeof input.password !== "string") {
    throw new Error("Completa correo, nombre, apellidos y contraseña.");
  }
  const email = input.email.trim().toLowerCase();
  const firstname = input.firstname.trim();
  const lastname = input.lastname.trim();
  const password = input.password;
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Ingresa un correo electrónico válido.");
  if (!firstname || !lastname || firstname.length > 255 || lastname.length > 255) throw new Error("Ingresa tu nombre y apellidos, con un máximo de 255 caracteres cada uno.");
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error("La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.");
  }
  if (password.length > 1024) throw new Error("La contraseña no puede superar los 1024 caracteres.");
  return { email, firstname, lastname, password };
}
