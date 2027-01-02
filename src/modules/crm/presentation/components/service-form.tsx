"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { Service } from "../../domain/entities/service";
import { requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import type { CreateFormProps } from "@/components/ui/create-panel";

export function ServiceForm({
  service: current,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { service?: Service }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [service] = useState(current);
  const title = service ? "Editar servicio" : "Nuevo servicio";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data = {
        name: requiredText(form, "name", "Nombre"),
        category: textValue(form, "category") || null,
        description: textValue(form, "description") || null,
      };
      if (service) await crm.updateService(service, data);
      else await crm.createService(data);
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
          <Field label="Nombre" invalid={failure.fields.includes("name")}>
            <Input
              name="name"
              autoFocus
              required
              maxLength={255}
              defaultValue={service?.name}
            />
          </Field>
          <Field
            label="Categoría (opcional)"
            invalid={failure.fields.includes("category")}
          >
            <Input
              name="category"
              maxLength={100}
              defaultValue={service?.category ?? ""}
            />
          </Field>
        </div>
        <Field
          label="Descripción (opcional)"
          invalid={failure.fields.includes("description")}
        >
          <Textarea
            name="description"
            maxLength={20000}
            defaultValue={service?.description ?? ""}
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : service
                ? "Guardar cambios"
                : "Crear servicio"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
