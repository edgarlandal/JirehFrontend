"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSession } from "@/modules/auth/client";
import type { Ticket } from "../../domain/entities/ticket";
import { formatDate } from "@/shared/lib/format-date";
import { memberName, priorities, ticketStatuses } from "../labels";

export function TicketRow({
  ticket,
  showCustomer,
}: {
  ticket: Ticket;
  showCustomer: boolean;
}) {
  const user = useSession();
  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Link
          href={`/clientes/${ticket.customer_id}/tickets/${ticket.id}`}
          className="min-w-0 flex-1 basis-48 break-words font-medium underline-offset-4 hover:underline"
        >
          {ticket.subject}
        </Link>
        <div className="flex flex-wrap gap-2">
          <StatusBadge value={ticket.priority}>
            Prioridad {priorities[ticket.priority].toLowerCase()}
          </StatusBadge>
          <StatusBadge value={ticket.status}>
            {ticketStatuses[ticket.status]}
          </StatusBadge>
        </div>
      </div>
      {showCustomer && (
        <p className="mt-1 break-words text-sm">
          <span className="sr-only">Cliente: </span>
          {ticket.customer_name}
        </p>
      )}
      <p className="mt-2 line-clamp-2 max-w-prose break-words text-sm leading-6 text-muted-foreground">
        {ticket.description}
      </p>
      <p className="mt-3 break-words text-xs text-muted-foreground">
        Responsable:{" "}
        {ticket.assigned_to_name
          ? memberName(ticket.assigned_to_name, ticket.assigned_to_id === user.id)
          : "Sin asignar"}{" "}
        · Creado por{" "}
        {memberName(ticket.created_by_name, ticket.created_by_id === user.id)} el{" "}
        <time dateTime={ticket.created_at}>{formatDate(ticket.created_at)}</time>
      </p>
    </li>
  );
}
