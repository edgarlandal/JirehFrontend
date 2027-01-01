"use client";

import { useCallback, useState } from "react";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { CreatePanel } from "./create-panel";
import { InteractionForm } from "./interaction-form";
import { InteractionItem } from "./interaction-item";

export function InteractionPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const [offset, setOffset] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => crm.listInteractions(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <CreatePanel
      label="Interacciones"
      title="Historial de conversaciones"
      action="Registrar interacción"
      savedMessage="Interacción registrada."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        setOffset(0);
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <InteractionForm customerId={customer.id} {...props} />}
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
                title="Todavía no hay interacciones"
                description="Registra llamadas, correos, reuniones o notas para conservar el contexto de este cliente."
              />
            ) : (
              <ol>
                {data.items.map((item) => (
                  <InteractionItem key={item.id} interaction={item} />
                ))}
              </ol>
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
