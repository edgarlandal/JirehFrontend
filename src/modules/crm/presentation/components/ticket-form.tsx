"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { Ticket } from "../../domain/entities/ticket";
import { optionValue, requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { priorities } from "../labels";
import { AssigneeField } from "./assignee-field";
import { ContactField } from "./contact-field";
import type { CreateFormProps } from "@/components/ui/create-panel";
import { ServiceField } from "./service-field";

export function TicketForm({
  customerId,
  ticket: current,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { customerId: string; ticket?: Ticket }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [ticket] = useState(current);
  const title = ticket ? "Editar ticket" : "Nuevo ticket";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data = {
        contact_id: textValue(form, "contact_id") || null,
        service_id: textValue(form, "service_id") || null,
        subject: requiredText(form, "subject", "Asunto"),
        description: requiredText(form, "description", "Descripción"),
        priority: optionValue(form, "priority", priorities),
        assigned_to_id: textValue(form, "assigned_to_id") || null,
      };
      if (ticket) await crm.updateTicket(ticket, data);
      else await crm.createTicket({ customer_id: customerId, ...data });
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
        <Field label="Asunto" invalid={failure.fields.includes("subject")}>
          <Input
            name="subject"
            autoFocus
            required
            maxLength={255}
            defaultValue={ticket?.subject}
            placeholder="¿Qué necesita el cliente?"
          />
        </Field>
        <Field
          label="Descripción"
          invalid={failure.fields.includes("description")}
        >
          <Textarea
            name="description"
            required
            maxLength={20000}
            defaultValue={ticket?.description}
          />
        </Field>
        <Field label="Prioridad" invalid={failure.fields.includes("priority")}>
          <Select name="priority" defaultValue={ticket?.priority ?? "NORMAL"}>
            {Object.entries(priorities).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <ServiceField
          invalid={failure.fields.includes("service_id")}
          value={ticket?.service_id}
          valueName={ticket?.service_name}
        />
        <ContactField
          customerId={customerId}
          invalid={failure.fields.includes("contact_id")}
          value={ticket?.contact_id}
          valueName={ticket?.contact_name}
        />
        <AssigneeField
          invalid={failure.fields.includes("assigned_to_id")}
          value={ticket?.assigned_to_id}
          valueName={ticket?.assigned_to_name}
        />
        <div className="flex gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : ticket
                ? "Guardar cambios"
                : "Crear ticket"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
