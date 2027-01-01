"use client";

import { createContext, useContext } from "react";
import type { AuthUseCases } from "../../application/use-cases";

const AuthContext = createContext<AuthUseCases | null>(null);

/** `src/app/providers.tsx` supplies the use cases, so components never import infrastructure. */
export const AuthProvider = AuthContext.Provider;

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth requires AuthProvider");
  return auth;
}
