"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError, SuccessMessage } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import { ticketTransitions, type Ticket } from "../../domain/entities/ticket";
import { optionValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { ticketStatuses } from "../labels";

/** Separate from the edit form, so a status conflict never discards typed text. */
export function TicketStatusForm({
  ticket,
  onSaved,
  onReload,
}: {
  ticket: Ticket;
  onSaved: () => void;
  onReload: () => void;
}) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  const [saved, setSaved] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaved(false);
    void run(async () => {
      await crm.updateTicket(ticket, {
        status: optionValue(form, "status", ticketStatuses),
      });
      setSaved(true);
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      className="flex flex-wrap items-end gap-3 border-t pt-5"
    >
      <Field
        label="Cambiar estado"
        invalid={failure.fields.includes("status")}
      >
        <Select
          key={ticket.status}
          name="status"
          disabled={pending}
          required
          defaultValue=""
        >
          <option value="" disabled>
            Selecciona el siguiente estado
          </option>
          {ticketTransitions[ticket.status].map((status) => (
            <option key={status} value={status}>
              {ticketStatuses[status]}
            </option>
          ))}
        </Select>
      </Field>
      <Button
        type="submit"
        variant="outline"
        className="h-11"
        disabled={pending}
      >
        {pending ? "Guardando…" : "Actualizar estado"}
      </Button>
      <div className="w-full empty:hidden">
        <SaveError {...failure} onReload={onReload} />
      </div>
      <SuccessMessage className="w-full">
        {saved && "Estado actualizado."}
      </SuccessMessage>
    </form>
  );
}
