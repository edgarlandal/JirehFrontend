"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { AppointmentForm } from "./appointment-form";
import { AppointmentRow } from "./appointment-row";

export function AppointmentPanel({ customer }: { customer: Customer }) {
  const crm = useCrm();
  const [creating, setCreating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listAppointments(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section aria-label="Citas">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Agenda del cliente</h2>
        {!creating && customer.status !== "INACTIVE" && (
          <Button
            variant="outline"
            onClick={() => {
              setCreating(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Nueva cita
          </Button>
        )}
      </div>
      {saved && (
        <p role="status" className="mb-4 text-sm text-emerald-800">
          Cita creada.
        </p>
      )}
      {creating && (
        <AppointmentForm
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
                title="No hay citas registradas"
                description="Agenda la próxima reunión y asigna un responsable para darle seguimiento."
              />
            ) : (
              <ul className="divide-y border-t">
                {data.items.map((appointment) => (
                  <AppointmentRow
                    key={appointment.id}
                    appointment={appointment}
                    onSaved={reload}
                  />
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
