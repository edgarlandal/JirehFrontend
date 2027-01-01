"use client";

import { createContext, useContext } from "react";
import { useResource } from "@/hooks/use-resource";
import { Loading, Notice } from "@/components/ui/feedback";
import type { AuthenticatedUser } from "../../domain/entities/authenticated-user";
import { useAuth } from "../hooks/use-auth";

const SessionContext = createContext<AuthenticatedUser | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { getCurrentUser } = useAuth();
  const { data, loading, error, reload } = useResource(getCurrentUser);
  if (loading)
    return (
      <main className="mx-auto max-w-xl px-6 py-20">
        <Loading />
      </main>
    );
  if (error || !data)
    return (
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="mb-6 text-xl font-semibold">
          No pudimos abrir tu sesión
        </h1>
        <Notice onRetry={reload}>{error}</Notice>
      </main>
    );
  return (
    <SessionContext.Provider value={data}>{children}</SessionContext.Provider>
  );
}
export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error("useSession requires SessionProvider");
  return user;
}
