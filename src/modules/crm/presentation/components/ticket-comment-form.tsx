"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError, SuccessMessage } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import type { TicketComment } from "../../domain/entities/ticket-comment";
import { requiredText } from "../form-values";
import { useCrm } from "../hooks/use-crm";

export function TicketCommentForm({
  ticketId,
  comment: current,
  onSaved,
  onCancel,
  onReload,
}: {
  ticketId: string;
  /** Without one, the form adds a comment. */
  comment?: TicketComment;
  onSaved: () => void;
  onCancel?: () => void;
  onReload?: () => void;
}) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the comment.
  const [comment] = useState(current);
  const hintId = useId();
  const [saved, setSaved] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setSaved(false);
    void run(async () => {
      const data = {
        body: requiredText(form, "body", "Comentario"),
        is_internal: form.has("is_internal"),
      };
      if (comment) await crm.updateTicketComment(comment, data);
      else {
        await crm.addTicketComment({ ticket_id: ticketId, ...data });
        element.reset();
        setSaved(true);
      }
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      aria-label={comment ? "Editar comentario" : undefined}
      className={
        comment
          ? "max-w-2xl space-y-3 rounded-lg border bg-background p-5"
          : "mb-7 max-w-2xl space-y-3"
      }
    >
      <Field
        label={comment ? "Editar comentario" : "Agregar comentario"}
        invalid={failure.fields.includes("body")}
      >
        <Textarea
          name="body"
          required
          maxLength={20000}
          autoFocus={Boolean(comment)}
          defaultValue={comment?.body}
          disabled={pending}
          placeholder="Comparte un avance o deja contexto para el equipo"
        />
      </Field>
      <div>
        <label className="flex w-fit items-center gap-2 py-1 text-sm">
          <input
            type="checkbox"
            name="is_internal"
            defaultChecked={comment?.is_internal ?? true}
            disabled={pending}
            aria-describedby={hintId}
            className="size-4 accent-brand-cobalt"
          />
          Solo para el equipo
        </label>
        <p id={hintId} className="text-xs leading-5 text-muted-foreground">
          Desmárcalo si se puede compartir con el cliente. La aplicación no le
          envía nada.{!comment && " Se guardará con tu nombre como autor."}
        </p>
      </div>
      <SaveError {...failure} onReload={onReload} />
      <SuccessMessage>{saved && "Comentario agregado."}</SuccessMessage>
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Guardando…"
            : comment
              ? "Guardar cambios"
              : "Agregar comentario"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onCancel}
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
