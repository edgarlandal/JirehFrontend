"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useSession } from "@/modules/auth/client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select, Textarea } from "@/components/ui/input";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import { useResource } from "@/hooks/use-resource";
import { cn } from "@/lib/utils";
import { ticketTransitions, useCrm, type TicketStatus } from "@/modules/crm/client";
import {
  formatDate,
  priorities,
  ticketStatuses,
} from "./labels";
import { requiredText, textValue } from "./form-values";

export function TicketDetail({
  customerId,
  ticketId,
}: {
  customerId: string;
  ticketId: string;
}) {
  const crm = useCrm();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const ticket = await crm.getTicket(ticketId, signal);
      if (ticket.customer_id !== customerId)
        throw new Error("Este ticket no pertenece al cliente seleccionado.");
      return ticket;
    },
    [crm, customerId, ticketId],
  );
  const { data: ticket, loading, error, reload } = useResource(load);
  const mutation = useMutation();
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Link
        href={`/clientes/${customerId}?tab=tickets`}
        className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Volver a los tickets del cliente
      </Link>
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        ticket && (
          <>
            <PageHeader
              title={ticket.subject}
              description={`Creado el ${formatDate(ticket.created_at)}`}
            />
            <div className="mb-8 rounded-xl border bg-card p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap gap-3">
                <StatusBadge value={ticket.status}>
                  {ticketStatuses[ticket.status]}
                </StatusBadge>
                <StatusBadge value={ticket.priority}>
                  Prioridad {priorities[ticket.priority].toLowerCase()}
                </StatusBadge>
              </div>
              <p className="mb-6 max-w-prose whitespace-pre-wrap break-words text-sm leading-7">
                {ticket.description}
              </p>
              <form
                key={ticket.status}
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  void mutation.run(async () => {
                    await crm.updateTicketStatus(
                      ticketId,
                      textValue(form, "status") as TicketStatus,
                    );
                    setSaved(true);
                    reload();
                  });
                }}
                className="flex flex-wrap items-end gap-3 border-t pt-5"
              >
                <Field label="Cambiar estado">
                  <Select
                    name="status"
                    disabled={mutation.pending}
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
                  disabled={mutation.pending}
                >
                  {mutation.pending ? "Guardando…" : "Actualizar estado"}
                </Button>
                {mutation.error && (
                  <div className="w-full">
                    <Notice>{mutation.error}</Notice>
                  </div>
                )}
                {saved && (
                  <p role="status" className="w-full text-sm text-emerald-800">
                    Estado actualizado.
                  </p>
                )}
              </form>
            </div>
            <Comments ticketId={ticketId} />
          </>
        )
      )}
    </>
  );
}

function Comments({ ticketId }: { ticketId: string }) {
  const crm = useCrm();
  const user = useSession();
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listTicketComments(ticketId, offset, signal),
    [crm, ticketId, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  const mutation = useMutation();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    void mutation.run(async () => {
      await crm.addTicketComment(
        ticketId,
        requiredText(form, "body", "Comentario"),
      );
      element.reset();
      setSaved(true);
      setOffset(0);
      reload();
    });
  }
  return (
    <section className="rounded-xl border bg-card p-5 sm:p-6">
      <h2 className="mb-5 text-lg font-semibold">Comentarios del equipo</h2>
      <form onSubmit={submit} className="mb-7 max-w-2xl space-y-3">
        <Field label="Agregar comentario">
          <Textarea
            name="body"
            required
            maxLength={20000}
            disabled={mutation.pending}
            placeholder="Comparte un avance o deja contexto para el equipo"
          />
        </Field>
        <p className="text-xs text-muted-foreground">
          Comentario interno. Se guardará con tu nombre como autor.
        </p>
        {mutation.error && <Notice>{mutation.error}</Notice>}
        {saved && (
          <p role="status" className="text-sm text-emerald-800">
            Comentario agregado.
          </p>
        )}
        <Button type="submit" disabled={mutation.pending}>
          {mutation.pending ? "Guardando…" : "Agregar comentario"}
        </Button>
      </form>
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        data && (
          <>
            {!data.items.length ? (
              <EmptyState
                title="Inicia la conversación"
                description="Los avances y acuerdos de este ticket aparecerán aquí."
              />
            ) : (
              <ol className="space-y-4 border-t py-6">
                {data.items.map((comment) => (
                  <li
                    key={comment.id}
                    className={cn(
                      "w-fit max-w-[min(65ch,90%)] rounded-xl px-4 py-3",
                      comment.author_user_id === user.id
                        ? "ml-auto bg-accent"
                        : "bg-muted",
                    )}
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                      <h3 className="text-sm font-medium">
                        {comment.author_user_id === user.id
                          ? `${user.firstname} ${user.lastname} (tú)`
                          : "Miembro del equipo"}
                      </h3>
                      <time
                        className="text-xs text-muted-foreground"
                        dateTime={comment.created_at}
                      >
                        {formatDate(comment.created_at)}
                      </time>
                    </div>
                    <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
                      {comment.body}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <Pagination
              total={data.total}
              offset={offset}
              onChange={setOffset}
            />
          </>
        )
      )}
    </section>
  );
}
