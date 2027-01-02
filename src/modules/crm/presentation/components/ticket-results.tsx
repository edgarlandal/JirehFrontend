"use client";

import type { Ref } from "react";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import type { useResource } from "@/hooks/use-resource";
import type { Page } from "@/shared/domain/page";
import type { Ticket } from "../../domain/entities/ticket";
import type { useListFilters } from "../hooks/use-list-filters";
import { TicketRow } from "./ticket-row";

/** Page of tickets, for one customer or for all of them. */
export function TicketResults({
  ref,
  resource: { data, loading, error, reload },
  filters: { values, offset, filtered, show },
  emptyDescription,
  showCustomer = false,
}: {
  ref: Ref<HTMLDivElement>;
  resource: ReturnType<typeof useResource<Page<Ticket>>>;
  filters: ReturnType<typeof useListFilters>;
  emptyDescription: string;
  showCustomer?: boolean;
}) {
  return (
    <div
      ref={ref}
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
                  filtered ? "No hay coincidencias" : "No hay tickets registrados"
                }
                description={
                  filtered
                    ? "Prueba con otro asunto o cambia los filtros."
                    : emptyDescription
                }
              />
            ) : (
              <ul className="divide-y border-t">
                {data.items.map((ticket) => (
                  <TicketRow
                    key={ticket.id}
                    ticket={ticket}
                    showCustomer={showCustomer}
                  />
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
  );
}
