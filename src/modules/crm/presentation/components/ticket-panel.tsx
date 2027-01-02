"use client";

import { useCallback, useRef } from "react";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { useListFilters } from "../hooks/use-list-filters";
import { priorities, ticketStatuses } from "../labels";
import { CreatePanel } from "@/components/ui/create-panel";
import { TicketFilters } from "./ticket-filters";
import { TicketForm } from "./ticket-form";
import { TicketResults } from "./ticket-results";

export function TicketPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const filters = useListFilters({
    search: true,
    options: { status: ticketStatuses, priority: priorities },
    ids: ["assigned_to_id", "contact_id", "service_id"],
    tab: "tickets",
  });
  const { values, query, show } = filters;
  const load = useCallback(
    (signal: AbortSignal) =>
      crm.listTickets(`customer_id=${customer.id}&${query}`, signal),
    [crm, customer.id, query],
  );
  const resource = useResource(load);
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
        resource.reload();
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
      <TicketResults
        ref={results}
        resource={resource}
        filters={filters}
        emptyDescription="Crea un ticket para dar seguimiento a una solicitud y conservar los comentarios del equipo."
      />
    </CreatePanel>
  );
}
