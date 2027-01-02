"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { useListFilters } from "../hooks/use-list-filters";
import { useSavedFocus } from "../hooks/use-saved-focus";
import { activeStates } from "../labels";
import { ActiveFilter, type ActiveFilterValues } from "./active-filter";
import { ContactForm } from "./contact-form";
import { ContactRow } from "./contact-row";
import { CreatePanel } from "./create-panel";

export function ContactPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const router = useRouter();
  const { search, state, offset, filtered, query } = useListFilters(
    "is_active",
    activeStates,
  );
  const load = useCallback(
    (signal: AbortSignal) =>
      crm.listContacts(`customer_id=${customer.id}&${query}`, signal),
    [crm, customer.id, query],
  );
  const { data, error, loading, reload } = useResource(load);
  const { results, markSaved } = useSavedFocus(data);
  const [message, setMessage] = useState("");

  function show(values: ActiveFilterValues & { offset?: string }) {
    const next = new URLSearchParams({ tab: "contactos" });
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
    setMessage("");
    router.push(`/clientes/${customer.id}?${next}`, { scroll: false });
  }
  return (
    <CreatePanel
      label="Contactos"
      title="Personas de contacto"
      action="Nuevo contacto"
      savedMessage="Contacto creado."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        show({});
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <ContactForm customerId={customer.id} {...props} />}
    >
      <ActiveFilter
        label="Buscar contactos"
        placeholder="Nombre, apellido o correo"
        search={search}
        state={state}
        onChange={(values) => {
          results.current?.focus();
          show(values);
        }}
      />
      <SuccessMessage className="mb-4">{message}</SuccessMessage>
      <div
        ref={results}
        tabIndex={-1}
        role="group"
        aria-label="Lista de contactos"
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
                      : "No hay contactos registrados"
                  }
                  description={
                    filtered
                      ? "Busca solo por nombre, apellido o correo, o cambia el estado."
                      : "Agrega a las personas con las que hablas para vincularlas a interacciones, citas y tickets."
                  }
                />
              ) : (
                <ul className="divide-y border-t">
                  {data.items.map((contact) => (
                    <ContactRow
                      key={contact.id}
                      contact={contact}
                      onReload={reload}
                      onSaved={(text) => {
                        markSaved();
                        setMessage(text);
                        reload();
                      }}
                    />
                  ))}
                </ul>
              )}
              <Pagination
                total={data.total}
                offset={offset}
                onChange={(next) =>
                  show({ search, is_active: state, offset: String(next) })
                }
              />
            </>
          )
        )}
      </div>
    </CreatePanel>
  );
}
