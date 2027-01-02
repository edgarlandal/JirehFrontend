"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import { useAuth } from "../hooks/use-auth";
import { useSession } from "./session-provider";

export function DeleteAccountForm() {
  const user = useSession();
  const { deleteAccount } = useAuth();
  const { run, pending, error } = useMutation();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get("confirmation"));
    void run(async () => {
      if (typed.trim().toLowerCase() !== user.email.toLowerCase())
        throw new Error("El correo no coincide con el de tu cuenta.");
      await deleteAccount();
      window.location.replace("/login?deleted=1");
    });
  }
  return (
    <section
      aria-labelledby="delete-account"
      className="rounded-xl border bg-card p-5 sm:p-6"
    >
      <h2 id="delete-account" className="text-lg font-semibold">
        Eliminar mi cuenta
      </h2>
      <p className="mt-2 mb-5 max-w-prose text-sm leading-6 text-muted-foreground">
        Es definitivo y no se puede deshacer. Si ya tienes clientes u otros
        registros, la cuenta no se puede eliminar; pide a un administrador que
        la desactive.
      </p>
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice>{error}</Notice>}
        <fieldset disabled={pending} className="space-y-5">
          <Field
            label="Escribe tu correo para confirmar"
            hint={`Tu correo es ${user.email}.`}
          >
            <Input
              type="email"
              name="confirmation"
              autoComplete="off"
              required
              maxLength={254}
            />
          </Field>
          <Button type="submit" variant="outline">
            {pending ? "Eliminando…" : "Eliminar mi cuenta"}
          </Button>
        </fieldset>
      </form>
    </section>
  );
}
