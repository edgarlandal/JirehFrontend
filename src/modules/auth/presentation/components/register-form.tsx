"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Notice } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";
import { publicRequest } from "@/lib/api/client";
import { parseRegistration } from "../domain/registration";
import { safeReturnPath } from "../domain/redirect";
import { useGuestRedirect } from "./use-guest-redirect";

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const { run, pending, error } = useMutation();
  useGuestRedirect(next);
  const loginUrl = `/login?next=${encodeURIComponent(safeReturnPath(next))}`;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const input = parseRegistration({
        email: form.get("email"),
        firstname: form.get("firstname"),
        lastname: form.get("lastname"),
        password: form.get("password"),
      });
      await publicRequest("/api/auth/register", input);
      router.replace(`${loginUrl}&registered=1`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Nombre">
          <Input
            name="firstname"
            autoComplete="given-name"
            required
            maxLength={255}
          />
        </Field>
        <Field label="Apellidos">
          <Input
            name="lastname"
            autoComplete="family-name"
            required
            maxLength={255}
          />
        </Field>
        <Field label="Correo electrónico">
          <Input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="nombre@empresa.com"
          />
        </Field>
        <Field label="Contraseña">
          <PasswordInput
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={1024}
            aria-describedby="password-requirements"
          />
        </Field>
        <p
          id="password-requirements"
          className="text-xs leading-5 text-muted-foreground"
        >
          Al menos 8 caracteres, una mayúscula, una minúscula y un número.
        </p>
        <Button type="submit" className="h-11 w-full">
          {pending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </fieldset>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes una cuenta?{" "}
        <Link
          href={loginUrl}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
