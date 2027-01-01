"use client";

import Link from "next/link";
import { Users, LogOut } from "lucide-react";
import { useSession } from "@/features/auth/session-provider";
import { publicRequest, withSessionLock } from "@/lib/api/client";
import { useMutation } from "@/hooks/use-mutation";
import { Brand } from "./ui/brand";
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
      <aside className="on-navy flex flex-wrap items-center gap-x-2 bg-brand-navy px-4 py-3 text-brand-off-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:px-0 lg:py-8">
        <Link
          href="/clientes"
          aria-label="Jireh, ir a clientes"
          className="lg:mx-6"
        >
          <Brand />
        </Link>
        <nav
          aria-label="Navegación principal"
          className="ml-auto lg:mt-10 lg:ml-0"
        >
          <Link
            href="/clientes"
            aria-current="page"
            className="flex min-h-11 items-center gap-3 border-b-3 border-brand-orange px-3 text-sm font-medium lg:border-b-0 lg:border-l-4 lg:bg-white/10 lg:px-5"
          >
            <Users size={18} aria-hidden="true" />
            Clientes
          </Link>
        </nav>
        <div className="flex items-center lg:mt-auto lg:block lg:border-t lg:border-white/15 lg:px-6 lg:pt-6">
          <div className="hidden min-w-0 lg:block">
            <p className="truncate text-sm font-medium">
              {user.firstname} {user.lastname}
            </p>
            <p className="mt-1 truncate text-xs text-white/75">{user.email}</p>
            <p className="mt-1 text-xs text-white/75">
              {user.role === "admin" ? "Administrador" : "Miembro del equipo"}
            </p>
          </div>
          <Button
            variant="ghost"
            className="h-11 hover:bg-white/10 hover:text-white lg:mt-4 lg:-ml-3 lg:w-full lg:justify-start"
            disabled={pending}
            onClick={logout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">
              {pending ? "Saliendo…" : "Cerrar sesión"}
            </span>
          </Button>
        </div>
        {error && (
          <div className="mt-3 w-full lg:px-4">
            <Notice>{error}</Notice>
          </div>
        )}
      </aside>
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 px-5 py-8 outline-none sm:px-8 lg:px-10 lg:py-10"
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
