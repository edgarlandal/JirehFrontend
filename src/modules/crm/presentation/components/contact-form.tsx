"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { Contact } from "../../domain/entities/contact";
import { requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import type { CreateFormProps } from "@/components/ui/create-panel";

export function ContactForm({
  customerId,
  contact: current,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { customerId: string; contact?: Contact }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [contact] = useState(current);
  const title = contact ? "Editar contacto" : "Nuevo contacto";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data = {
        firstname: requiredText(form, "firstname", "Nombre"),
        lastname: textValue(form, "lastname") || null,
        position: textValue(form, "position") || null,
        email: textValue(form, "email") || null,
        phone: textValue(form, "phone") || null,
      };
      if (contact) await crm.updateContact(contact, data);
      else await crm.createContact({ customer_id: customerId, ...data });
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
      <SaveError {...failure} onReload={onReload} />
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nombre" invalid={failure.fields.includes("firstname")}>
            <Input
              name="firstname"
              autoFocus
              required
              maxLength={255}
              defaultValue={contact?.firstname}
            />
          </Field>
          <Field
            label="Apellidos (opcional)"
            invalid={failure.fields.includes("lastname")}
          >
            <Input
              name="lastname"
              maxLength={255}
              defaultValue={contact?.lastname ?? ""}
            />
          </Field>
        </div>
        <Field
          label="Puesto (opcional)"
          invalid={failure.fields.includes("position")}
        >
          <Input
            name="position"
            maxLength={255}
            defaultValue={contact?.position ?? ""}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Correo electrónico (opcional)"
            invalid={failure.fields.includes("email")}
          >
            <Input
              type="email"
              name="email"
              maxLength={255}
              defaultValue={contact?.email ?? ""}
            />
          </Field>
          <Field
            label="Teléfono (opcional)"
            invalid={failure.fields.includes("phone")}
          >
            <Input
              type="tel"
              name="phone"
              maxLength={50}
              defaultValue={contact?.phone ?? ""}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : contact
                ? "Guardar cambios"
                : "Crear contacto"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
