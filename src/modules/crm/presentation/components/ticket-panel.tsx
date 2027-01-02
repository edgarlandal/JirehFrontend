"use client";

import { useCallback, useRef } from "react";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { useListFilters } from "../hooks/use-list-filters";
import { priorities, ticketStatuses } from "../labels";
import { CreatePanel } from "@/components/ui/create-panel";
import { TicketFilters } from "./ticket-filters";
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
  const { values, offset, filtered, query, show } = useListFilters({
    search: true,
    options: { status: ticketStatuses, priority: priorities },
    ids: ["assigned_to_id", "contact_id", "service_id"],
    tab: "tickets",
  });
  const load = useCallback(
    (signal: AbortSignal) =>
      crm.listTickets(`customer_id=${customer.id}&${query}`, signal),
    [crm, customer.id, query],
  );
  const { data, error, loading, reload } = useResource(load);
  const results = useRef<HTMLDivElement>(null);
  return (
    <CreatePanel
      label="Tickets"
      title="Solicitudes y seguimiento"
      action="Nuevo ticket"
      savedMessage="Ticket creado."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        show({});
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <TicketForm customerId={customer.id} {...props} />}
    >
      <TicketFilters
        customerId={customer.id}
        values={values}
        onChange={(next) => {
          results.current?.focus();
          show(next);
        }}
      />
      <div
        ref={results}
        tabIndex={-1}
        role="group"
        aria-label="Lista de tickets"
        className="outline-none"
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
                  title={
                    filtered
                      ? "No hay coincidencias"
                      : "No hay tickets registrados"
                  }
                  description={
                    filtered
                      ? "Prueba con otro asunto o cambia los filtros."
                      : "Crea un ticket para dar seguimiento a una solicitud y conservar los comentarios del equipo."
                  }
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
                onChange={(next) => show(values, next)}
              />
            </>
          )
        )}
      </div>
    </CreatePanel>
  );
}
