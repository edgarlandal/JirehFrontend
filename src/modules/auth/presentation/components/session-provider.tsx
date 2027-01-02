"use client";

import { createContext, useContext } from "react";
import { useResource } from "@/hooks/use-resource";
import { Loading, Notice } from "@/components/ui/feedback";
import type { AuthenticatedUser } from "../../domain/entities/authenticated-user";
import { useAuth } from "../hooks/use-auth";

const SessionContext = createContext<{
  user: AuthenticatedUser;
  reload: () => void;
} | null>(null);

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
    <SessionContext.Provider value={{ user: data, reload }}>
      {children}
    </SessionContext.Provider>
  );
}
function useSessionContext() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession requires SessionProvider");
  return session;
}

export function useSession() {
  return useSessionContext().user;
}

/** Asks the API for the user again, keeping the screen open. */
export function useReloadSession() {
  return useSessionContext().reload;
}
