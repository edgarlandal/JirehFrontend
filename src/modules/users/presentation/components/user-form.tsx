"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useMutation } from "@/hooks/use-mutation";
import { parseProfile, parseRegistration } from "@/modules/auth/client";
import type { User } from "../../domain/entities/user";
import { useUsers } from "../hooks/use-users";

export function UserForm({
  user,
  onSaved,
  onCancel,
}: {
  user?: User;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { createUser, updateUser } = useUsers();
  const { run, pending, error, fields } = useMutation();
  const title = user ? "Editar usuario" : "Nuevo usuario";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    void run(async () => {
      if (user) await updateUser(user.id, parseProfile(data));
      else await createUser(parseRegistration(data));
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      aria-label={title}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">{title}</h3>
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nombre" invalid={fields.includes("firstname")}>
            <Input
              name="firstname"
              autoComplete="off"
              autoFocus
              required
              maxLength={255}
              defaultValue={user?.firstname}
            />
          </Field>
          <Field label="Apellidos" invalid={fields.includes("lastname")}>
            <Input
              name="lastname"
              autoComplete="off"
              required
              maxLength={255}
              defaultValue={user?.lastname}
            />
          </Field>
        </div>
        {!user && (
          <>
            <Field
              label="Correo electrónico"
              invalid={fields.includes("email")}
            >
              <Input
                type="email"
                name="email"
                autoComplete="off"
                required
                maxLength={254}
                placeholder="nombre@empresa.com"
              />
            </Field>
            <Field
              label="Contraseña inicial"
              hint="Entre 8 y 128 caracteres, una mayúscula, una minúscula y un número. Entrégala por un medio seguro: la aplicación no envía correos."
              invalid={fields.includes("password")}
            >
              {/* No maxLength: the browser would silently cut a pasted password. */}
              <PasswordInput
                name="password"
                autoComplete="new-password"
                required
                minLength={8}
              />
            </Field>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : user
                ? "Guardar cambios"
                : "Crear usuario"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
