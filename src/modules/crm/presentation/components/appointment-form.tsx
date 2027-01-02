"use client";

import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import { dateValue, requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { AssigneeField } from "./assignee-field";
import { ContactField } from "./contact-field";
import type { CreateFormProps } from "./create-panel";

export function AppointmentForm({
  customerId,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { customerId: string }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const startsAt = dateValue(form, "starts_at");
      const endsAt = dateValue(form, "ends_at");
      if (endsAt <= startsAt)
        throw new Error(
          "La hora de término debe ser posterior a la hora de inicio.",
        );
      await crm.createAppointment({
        customer_id: customerId,
        contact_id: textValue(form, "contact_id") || null,
        title: requiredText(form, "title", "Título"),
        assigned_to_id: requiredText(form, "assigned_to_id", "Responsable"),
        starts_at: startsAt,
        ends_at: endsAt,
        description: textValue(form, "description") || null,
        location: textValue(form, "location") || null,
      });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      aria-label="Nueva cita"
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">Nueva cita</h3>
      <SaveError {...failure} onReload={onReload} />
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Título" invalid={failure.fields.includes("title")}>
          <Input
            name="title"
            autoFocus
            required
            maxLength={255}
            placeholder="Motivo de la cita"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Inicio" invalid={failure.fields.includes("starts_at")}>
            <Input name="starts_at" type="datetime-local" required />
          </Field>
          <Field label="Término" invalid={failure.fields.includes("ends_at")}>
            <Input name="ends_at" type="datetime-local" required />
          </Field>
        </div>
        <ContactField
          customerId={customerId}
          invalid={failure.fields.includes("contact_id")}
        />
        <AssigneeField
          required
          invalid={failure.fields.includes("assigned_to_id")}
        />
        <Field
          label="Lugar (opcional)"
          invalid={failure.fields.includes("location")}
        >
          <Input name="location" maxLength={500} />
        </Field>
        <Field
          label="Descripción (opcional)"
          invalid={failure.fields.includes("description")}
        >
          <Textarea name="description" maxLength={20000} />
        </Field>
        <p className="text-xs text-muted-foreground">
          Las horas corresponden a la zona horaria de tu dispositivo.
        </p>
        <div className="flex gap-3">
          <Button type="submit">{pending ? "Guardando…" : "Crear cita"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
