"use client";

import { createContext, useContext } from "react";
import type { UsersUseCases } from "../../application/use-cases";

const UsersContext = createContext<UsersUseCases | null>(null);

/** `src/app/providers.tsx` supplies the use cases, so components never import infrastructure. */
export const UsersProvider = UsersContext.Provider;

export function useUsers() {
  const users = useContext(UsersContext);
  if (!users) throw new Error("useUsers requires UsersProvider");
  return users;
}
