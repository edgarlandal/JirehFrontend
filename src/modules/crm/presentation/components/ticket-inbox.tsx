"use client";

import { useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { useCrm } from "../hooks/use-crm";
import { useListFilters, type FilterValues } from "../hooks/use-list-filters";
import { priorities, ticketStatuses } from "../labels";
import { TicketFilters } from "./ticket-filters";
import { TicketResults } from "./ticket-results";

export function TicketInbox() {
  const crm = useCrm();
  const user = useSession();
  const filters = useListFilters({
    search: true,
    options: { status: ticketStatuses, priority: priorities },
    ids: ["assigned_to_id", "service_id"],
  });
  const { values, query } = filters;
  const load = useCallback(
    (signal: AbortSignal) => crm.listTickets(query, signal),
    [crm, query],
  );
  const resource = useResource(load);
  const results = useRef<HTMLDivElement>(null);
  const onlyMine = values.assigned_to_id === user.id;

  function change(next: FilterValues) {
    results.current?.focus();
    filters.show(next);
  }

  return (
    <>
      <PageHeader
        title="Tickets"
        description={
          user.role === "admin"
            ? "Las solicitudes de todos los clientes."
            : "Las solicitudes de tus clientes. Si te asignaron un ticket de un cliente que no es tuyo, no aparece aquí."
        }
      >
        <Button
          variant={onlyMine ? "default" : "outline"}
          aria-pressed={onlyMine}
          onClick={() =>
            filters.show({
              ...values,
              assigned_to_id: onlyMine ? "" : user.id,
            })
          }
        >
          Asignados a mí
        </Button>
      </PageHeader>
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <TicketFilters values={values} onChange={change} />
        <TicketResults
          ref={results}
          resource={resource}
          filters={filters}
          emptyDescription="Los tickets se crean desde la ficha de cada cliente."
          showCustomer
        />
      </div>
    </>
  );
}
