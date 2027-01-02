"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Loading,
  Notice,
  SaveError,
  SuccessMessage,
} from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { ticketTransitions } from "../../domain/entities/ticket";
import { optionValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { formatDate, memberName, priorities, ticketStatuses } from "../labels";
import { TicketComments } from "./ticket-comments";

export function TicketDetail({
  customerId,
  ticketId,
}: {
  customerId: string;
  ticketId: string;
}) {
  const crm = useCrm();
  const user = useSession();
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
  const { run, pending, ...failure } = useMutation();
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
              description={`Creado por ${memberName(ticket.created_by_name, ticket.created_by_id === user.id)} el ${formatDate(ticket.created_at)}`}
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
              <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-4 text-sm">
                {[
                  [
                    "Responsable",
                    ticket.assigned_to_name
                      ? memberName(
                          ticket.assigned_to_name,
                          ticket.assigned_to_id === user.id,
                        )
                      : "Sin asignar",
                  ],
                  ["Contacto", ticket.contact_name],
                  ["Servicio", ticket.service_name],
                ].map(
                  ([label, value]) =>
                    value && (
                      <div key={label} className="min-w-0">
                        <dt className="mb-1 text-xs text-muted-foreground">
                          {label}
                        </dt>
                        <dd className="break-words">{value}</dd>
                      </div>
                    ),
                )}
              </dl>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  setSaved(false);
                  void run(async () => {
                    await crm.updateTicketStatus(
                      ticketId,
                      optionValue(form, "status", ticketStatuses),
                    );
                    setSaved(true);
                    reload();
                  });
                }}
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
                  <SaveError {...failure} onReload={reload} />
                </div>
                <SuccessMessage className="w-full">
                  {saved && "Estado actualizado."}
                </SuccessMessage>
              </form>
            </div>
            <TicketComments ticketId={ticketId} />
          </>
        )
      )}
    </>
  );
}
