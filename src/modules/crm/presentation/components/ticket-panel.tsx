"use client";

import { useCallback, useState } from "react";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { CreatePanel } from "./create-panel";
import { TicketForm } from "./ticket-form";
import { TicketRow } from "./ticket-row";

export function TicketPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const [offset, setOffset] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => crm.listTickets(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <CreatePanel
      label="Tickets"
      title="Solicitudes y seguimiento"
      action="Nuevo ticket"
      savedMessage="Ticket creado."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        setOffset(0);
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <TicketForm customerId={customer.id} {...props} />}
    >
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        data && (
          <>
            {!data.items.length ? (
              <EmptyState
                title="No hay tickets registrados"
                description="Crea un ticket para dar seguimiento a una solicitud y conservar los comentarios del equipo."
              />
            ) : (
              <ul className="divide-y border-t">
                {data.items.map((ticket) => (
                  <TicketRow key={ticket.id} ticket={ticket} />
                ))}
              </ul>
            )}
            <Pagination
              total={data.total}
              offset={offset}
              onChange={setOffset}
            />
          </>
        )
      )}
    </CreatePanel>
  );
}
