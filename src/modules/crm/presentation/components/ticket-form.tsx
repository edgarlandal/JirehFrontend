"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { Priority } from "../../domain/entities/ticket";
import { requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { priorities } from "../labels";
import { AssigneeField } from "./assignee-field";

export function TicketForm({
  customerId,
  onSaved,
  onCancel,
}: {
  customerId: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const crm = useCrm();
  const { run, pending, error } = useMutation();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await crm.createTicket({
        customer_id: customerId,
        subject: requiredText(form, "subject", "Asunto"),
        description: requiredText(form, "description", "Descripción"),
        priority: textValue(form, "priority") as Priority,
        assigned_to_id: textValue(form, "assigned_to_id") || null,
      });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">Nuevo ticket</h3>
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Asunto">
          <Input
            name="subject"
            required
            maxLength={255}
            placeholder="¿Qué necesita el cliente?"
          />
        </Field>
        <Field label="Descripción">
          <Textarea name="description" required maxLength={20000} />
        </Field>
        <Field label="Prioridad">
          <Select name="priority" defaultValue="NORMAL">
            {Object.entries(priorities).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <AssigneeField />
        <div className="flex gap-3">
          <Button type="submit">
            {pending ? "Guardando…" : "Crear ticket"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
