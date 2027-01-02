"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";
import { safeReturnPath } from "../../domain/redirect";
import { useAuth } from "../hooks/use-auth";
import { useGuestRedirect } from "../hooks/use-guest-redirect";

export function LoginForm({
  next,
  expired,
  logoutWarning,
  registered,
  deleted,
}: {
  next: string;
  expired: boolean;
  logoutWarning: boolean;
  registered: boolean;
  deleted: boolean;
}) {
  const router = useRouter();
  const { signIn } = useAuth();
  const { run, pending, error } = useMutation();
  useGuestRedirect(next);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      await signIn({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      router.replace(safeReturnPath(next));
      router.refresh();
    });
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      {registered && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          Tu cuenta fue creada. Ya puedes iniciar sesión.
        </p>
      )}
      {deleted && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          Tu cuenta fue eliminada.
        </p>
      )}
      {expired && (
        <p role="status" className="rounded-lg bg-muted p-3 text-sm">
          Tu sesión terminó. Inicia sesión para continuar donde estabas.
        </p>
      )}
      {logoutWarning && (
        <Notice>
          La sesión se cerró en este navegador, pero no pudimos revocarla en el
          servidor.
        </Notice>
      )}
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Correo electrónico">
          <Input
            type="email"
            name="email"
            autoComplete="username"
            required
            maxLength={254}
            placeholder="nombre@empresa.com"
          />
        </Field>
        <Field label="Contraseña">
          <PasswordInput
            name="password"
            autoComplete="current-password"
            required
            maxLength={1024}
          />
        </Field>
        <Button type="submit" className="h-11 w-full">
          {pending ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </fieldset>
      <p className="text-center text-sm text-muted-foreground">
        ¿No tienes una cuenta?{" "}
        <Link
          href={`/registro?next=${encodeURIComponent(safeReturnPath(next))}`}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Regístrate
        </Link>
      </p>
    </form>
  );
}
