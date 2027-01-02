"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice, SuccessMessage } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import { requiredText } from "../form-values";
import { useCrm } from "../hooks/use-crm";

export function TicketCommentForm({
  ticketId,
  onSaved,
}: {
  ticketId: string;
  onSaved: () => void;
}) {
  const crm = useCrm();
  const { run, pending, error, fields } = useMutation();
  const hintId = useId();
  const [saved, setSaved] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setSaved(false);
    void run(async () => {
      await crm.addTicketComment({
        ticket_id: ticketId,
        body: requiredText(form, "body", "Comentario"),
        is_internal: form.has("is_internal"),
      });
      element.reset();
      setSaved(true);
      onSaved();
    });
  }
  return (
    <form onSubmit={submit} className="mb-7 max-w-2xl space-y-3">
      <Field label="Agregar comentario" invalid={fields.includes("body")}>
        <Textarea
          name="body"
          required
          maxLength={20000}
          disabled={pending}
          placeholder="Comparte un avance o deja contexto para el equipo"
        />
      </Field>
      <div>
        <label className="flex w-fit items-center gap-2 py-1 text-sm">
          <input
            type="checkbox"
            name="is_internal"
            defaultChecked
            disabled={pending}
            aria-describedby={hintId}
            className="size-4 accent-brand-cobalt"
          />
          Solo para el equipo
        </label>
        <p id={hintId} className="text-xs leading-5 text-muted-foreground">
          Desmárcalo si se puede compartir con el cliente. La aplicación no le
          envía nada. Se guardará con tu nombre como autor.
        </p>
      </div>
      {error && <Notice>{error}</Notice>}
      <SuccessMessage>{saved && "Comentario agregado."}</SuccessMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Agregar comentario"}
      </Button>
    </form>
  );
}
