"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { TicketForm } from "./ticket-form";
import { TicketRow } from "./ticket-row";

export function TicketPanel({ customer }: { customer: Customer }) {
  const crm = useCrm();
  const [creating, setCreating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listTickets(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section aria-label="Tickets">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Solicitudes y seguimiento</h2>
        {!creating && customer.status !== "INACTIVE" && (
          <Button
            variant="outline"
            onClick={() => {
              setCreating(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Nuevo ticket
          </Button>
        )}
      </div>
      {saved && (
        <p role="status" className="mb-4 text-sm text-emerald-800">
          Ticket creado.
        </p>
      )}
      {creating && (
        <TicketForm
          customerId={customer.id}
          onCancel={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setSaved(true);
            setOffset(0);
            reload();
          }}
        />
      )}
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
    </section>
  );
}
