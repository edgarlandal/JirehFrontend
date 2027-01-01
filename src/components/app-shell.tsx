"use client";

import Link from "next/link";
import { Users, LogOut } from "lucide-react";
import { useSession } from "@/features/auth/session-provider";
import { publicRequest, withSessionLock } from "@/lib/api/client";
import { useMutation } from "@/hooks/use-mutation";
import { Button } from "./ui/button";
import { Notice } from "./ui/feedback";

export function AppShell({ children }: { children: React.ReactNode }) {
  const user = useSession();
  const { run, pending, error } = useMutation();
  function logout() {
    void run(() =>
      withSessionLock(async () => {
        const result = await publicRequest<{ revoked: boolean }>(
          "/api/auth/logout",
          {},
        );
        window.location.replace(
          result.revoked ? "/login" : "/login?logout=local",
        );
      }),
    );
  }
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <a
        href="#main"
        className="sr-only fixed z-50 rounded bg-primary p-3 text-primary-foreground focus:not-sr-only"
      >
        Saltar al contenido
      </a>
      <aside className="flex flex-col border-b bg-muted/40 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="brand-gradient-top flex items-center justify-between bg-primary px-5 py-5 text-primary-foreground lg:px-6 lg:py-8">
          <Link
            href="/clientes"
            className="flex items-center gap-3 text-xl font-semibold tracking-tight"
          >
            <span className="flex size-9 items-center justify-center rounded-lg border border-white/30 text-base">
              J
            </span>
            <span className="brand-wordmark">Jireh</span>
          </Link>
          <span className="text-xs text-primary-foreground/70 lg:hidden">
            CRM
          </span>
        </div>
        <nav aria-label="Navegación principal" className="px-3 pb-4 lg:pt-2">
          <Link
            href="/clientes"
            aria-current="page"
            className="flex items-center gap-3 rounded-lg bg-background px-3 py-3 text-sm font-medium ring-1 ring-border"
          >
            <Users size={18} aria-hidden="true" />
            Clientes
          </Link>
        </nav>
        <div className="flex items-center gap-3 border-t px-5 py-4 lg:mt-auto lg:block lg:px-6 lg:py-6">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {user.firstname} {user.lastname}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <p className="mt-2 hidden text-xs text-muted-foreground lg:block">
              {user.role === "admin" ? "Administrador" : "Miembro del equipo"}
            </p>
          </div>
          <Button
            variant="ghost"
            className="shrink-0 lg:mt-4 lg:w-full lg:justify-start"
            disabled={pending}
            onClick={logout}
          >
            <LogOut size={16} aria-hidden="true" />
            {pending ? "Saliendo…" : "Cerrar sesión"}
          </Button>
          {error && <Notice>{error}</Notice>}
        </div>
      </aside>
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 px-5 py-8 outline-none sm:px-8 lg:px-12 lg:py-10"
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
