"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { Interaction } from "../../domain/entities/interaction";
import { dateValue, editedDate, optionValue, requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { channels, localDateTime } from "../labels";
import { ContactField } from "./contact-field";
import type { CreateFormProps } from "@/components/ui/create-panel";

export function InteractionForm({
  customerId,
  interaction: current,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { customerId: string; interaction?: Interaction }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [interaction] = useState(current);
  const [initialDate] = useState(() =>
    localDateTime(interaction && new Date(interaction.occurred_at)),
  );
  const title = interaction ? "Editar interacción" : "Registrar interacción";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data = {
        contact_id: textValue(form, "contact_id") || null,
        channel: optionValue(form, "channel", channels),
        summary: requiredText(form, "summary", "Resumen"),
        occurred_at: interaction
          ? editedDate(form, "occurred_at", interaction.occurred_at)
          : dateValue(form, "occurred_at"),
      };
      if (interaction) await crm.updateInteraction(interaction, data);
      else await crm.createInteraction({ customer_id: customerId, ...data });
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
          <Field label="Canal" invalid={failure.fields.includes("channel")}>
            <Select name="channel" autoFocus defaultValue={interaction?.channel ?? "CALL"}>
              {Object.entries(channels).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Fecha y hora"
            invalid={failure.fields.includes("occurred_at")}
          >
            <Input
              type="datetime-local"
              name="occurred_at"
              required
              defaultValue={initialDate}
            />
          </Field>
        </div>
        <ContactField
          customerId={customerId}
          invalid={failure.fields.includes("contact_id")}
          value={interaction?.contact_id}
          valueName={interaction?.contact_name}
        />
        <Field label="Resumen" invalid={failure.fields.includes("summary")}>
          <Textarea
            name="summary"
            required
            maxLength={20000}
            defaultValue={interaction?.summary}
            placeholder="¿Qué conversaron y cuál es el siguiente paso?"
          />
        </Field>
        <div className="flex gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : interaction
                ? "Guardar cambios"
                : "Guardar interacción"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
