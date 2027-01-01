"use client";

import { useCallback, useState } from "react";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { CreatePanel } from "./create-panel";
import { AppointmentForm } from "./appointment-form";
import { AppointmentRow } from "./appointment-row";

export function AppointmentPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const [offset, setOffset] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => crm.listAppointments(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <CreatePanel
      label="Citas"
      title="Agenda del cliente"
      action="Nueva cita"
      savedMessage="Cita creada."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        setOffset(0);
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <AppointmentForm customerId={customer.id} {...props} />}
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
    </CreatePanel>
  );
}
