"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice, SuccessMessage } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import { useAuth } from "../hooks/use-auth";
import { useReloadSession, useSession } from "./session-provider";

export function ProfileForm() {
  const user = useSession();
  const reloadSession = useReloadSession();
  const { updateProfile } = useAuth();
  const { run, pending, error, fields } = useMutation();
  const [saved, setSaved] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaved(false);
    void run(async () => {
      await updateProfile({
        firstname: form.get("firstname"),
        lastname: form.get("lastname"),
      });
      setSaved(true);
      reloadSession();
    });
  }
  return (
    <form onSubmit={submit} aria-label="Editar perfil" className="space-y-5">
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nombre" invalid={fields.includes("firstname")}>
            <Input
              name="firstname"
              autoComplete="given-name"
              required
              maxLength={255}
              defaultValue={user.firstname}
            />
          </Field>
          <Field label="Apellidos" invalid={fields.includes("lastname")}>
            <Input
              name="lastname"
              autoComplete="family-name"
              required
              maxLength={255}
              defaultValue={user.lastname}
            />
          </Field>
        </div>
        <Button type="submit">
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </fieldset>
      <SuccessMessage>{saved && "Cambios guardados."}</SuccessMessage>
    </form>
  );
}
