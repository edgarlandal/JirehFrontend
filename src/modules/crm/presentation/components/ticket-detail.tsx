"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loading, Notice, SuccessMessage } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { useCrm } from "../hooks/use-crm";
import { formatDate } from "@/shared/lib/format-date";
import { memberName, priorities, ticketStatuses } from "../labels";
import { TicketComments } from "./ticket-comments";
import { TicketForm } from "./ticket-form";
import { TicketStatusForm } from "./ticket-status-form";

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
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const editButton = useRef<HTMLButtonElement>(null);

  function closeForm() {
    setEditing(false);
    editButton.current?.focus();
  }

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
            >
              <Button
                ref={editButton}
                variant="outline"
                onClick={() => {
                  setEditing(!editing);
                  setMessage("");
                }}
              >
                <Pencil size={15} aria-hidden="true" />
                {editing ? "Cerrar edición" : "Editar ticket"}
              </Button>
            </PageHeader>
            <SuccessMessage className="mb-5">{message}</SuccessMessage>
            {editing ? (
              <TicketForm
                customerId={customerId}
                ticket={ticket}
                onCancel={closeForm}
                onSaved={() => {
                  closeForm();
                  setMessage("Cambios guardados.");
                  reload();
                }}
                onReload={() => {
                  closeForm();
                  reload();
                }}
              />
            ) : (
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
                    ["Resuelto", ticket.resolved_at && formatDate(ticket.resolved_at)],
                    ["Cerrado", ticket.closed_at && formatDate(ticket.closed_at)],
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
                <TicketStatusForm
                  ticket={ticket}
                  onSaved={() => {
                    setMessage("");
                    reload();
                  }}
                  onReload={reload}
                />
              </div>
            )}
            <TicketComments ticketId={ticketId} />
          </>
        )
      )}
    </>
  );
}
