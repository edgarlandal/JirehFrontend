"use client";

import { useState } from "react";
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
  const [saved, setSaved] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setSaved(false);
    void run(async () => {
      await crm.addTicketComment(
        ticketId,
        requiredText(form, "body", "Comentario"),
      );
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
      <p className="text-xs text-muted-foreground">
        Comentario interno. Se guardará con tu nombre como autor.
      </p>
      {error && <Notice>{error}</Notice>}
      <SuccessMessage>{saved && "Comentario agregado."}</SuccessMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Agregar comentario"}
      </Button>
    </form>
  );
}
