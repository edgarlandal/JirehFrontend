"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Notice } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";
import { safeReturnPath } from "../../domain/redirect";
import { useAuth } from "../hooks/use-auth";
import { useGuestRedirect } from "../hooks/use-guest-redirect";

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const { register } = useAuth();
  const { run, pending, error, fields } = useMutation();
  useGuestRedirect(next);
  const loginUrl = `/login?next=${encodeURIComponent(safeReturnPath(next))}`;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await register({
        email: form.get("email"),
        firstname: form.get("firstname"),
        lastname: form.get("lastname"),
        password: form.get("password"),
      });
      router.replace(`${loginUrl}&registered=1`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Nombre" invalid={fields.includes("firstname")}>
          <Input
            name="firstname"
            autoComplete="given-name"
            required
            maxLength={255}
          />
        </Field>
        <Field label="Apellidos" invalid={fields.includes("lastname")}>
          <Input
            name="lastname"
            autoComplete="family-name"
            required
            maxLength={255}
          />
        </Field>
        <Field label="Correo electrónico" invalid={fields.includes("email")}>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="nombre@empresa.com"
          />
        </Field>
        <Field label="Contraseña" invalid={fields.includes("password")}>
          {/* No maxLength: the browser would silently cut a pasted password. */}
          <PasswordInput
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            aria-describedby="password-requirements"
          />
        </Field>
        <p
          id="password-requirements"
          className="text-xs leading-5 text-muted-foreground"
        >
          Entre 8 y 128 caracteres, una mayúscula, una minúscula y un número.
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
