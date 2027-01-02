"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUserRound, LogOut } from "lucide-react";
import { roles, useAuth, useSession } from "@/modules/auth/client";
import { useMutation } from "@/hooks/use-mutation";
import { cn } from "@/lib/utils";
import { sections } from "./navigation";
import { Brand } from "./ui/brand";
import { Button } from "./ui/button";
import { Notice } from "./ui/feedback";

export function AppShell({ children }: { children: React.ReactNode }) {
  const user = useSession();
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { run, pending, error } = useMutation();
  function logout() {
    void run(async () => {
      const { revoked } = await signOut();
      window.location.replace(revoked ? "/login" : "/login?logout=local");
    });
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
          className="order-last -mb-3 w-full overflow-x-auto lg:order-none lg:mt-10 lg:mb-0"
        >
          <ul className="flex lg:block">
            {sections
              .filter(({ adminOnly }) => !adminOnly || user.role === "admin")
              .map(({ href, label, icon: Icon }) => {
                const current =
                  pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href} className="shrink-0 grow sm:grow-0">
                    <Link
                      href={href}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 flex-col items-center gap-1 border-b-3 px-2 py-2 text-xs font-medium -outline-offset-2 sm:flex-row sm:gap-3 sm:px-3 sm:py-0 sm:text-sm lg:border-b-0 lg:border-l-4 lg:px-5",
                        current
                          ? "border-brand-orange lg:bg-white/10"
                          : "border-transparent hover:bg-white/10",
                      )}
                    >
                      <Icon size={18} aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center lg:mt-auto lg:ml-0 lg:block lg:border-t lg:border-white/15 lg:px-6 lg:pt-6">
          <div className="hidden min-w-0 lg:block">
            <p className="truncate text-sm font-medium">
              {user.firstname} {user.lastname}
            </p>
            <p className="mt-1 truncate text-xs text-white/75">{user.email}</p>
            <p className="mt-1 text-xs text-white/75">
              {roles[user.role]}
            </p>
          </div>
          <Button
            asChild
            variant="ghost"
            className={cn(
              "h-11 hover:bg-white/10 hover:text-white lg:mt-4 lg:-ml-3 lg:w-full lg:justify-start",
              pathname === "/perfil" && "bg-white/10",
            )}
          >
            <Link
              href="/perfil"
              aria-current={pathname === "/perfil" ? "page" : undefined}
            >
              <CircleUserRound size={16} aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Mi perfil</span>
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="h-11 hover:bg-white/10 hover:text-white lg:-ml-3 lg:w-full lg:justify-start"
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
          <div className="order-last mt-6 w-full lg:mt-3 lg:px-4">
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
