"use client";

import { useCallback, useState } from "react";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { invertedRangeMessage } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { useListFilters, type FilterValues } from "../hooks/use-list-filters";
import { useSavedFocus } from "@/hooks/use-saved-focus";
import { channels } from "../labels";
import { ContactFilter } from "./contact-field";
import { CreatePanel } from "@/components/ui/create-panel";
import { FilterForm } from "./filter-form";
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
  const filters = useListFilters({
    options: { channel: channels },
    ids: ["contact_id"],
    dates: "occurred",
    tab: "interacciones",
  });
  const { values, offset, filtered, query, invertedRange } = filters;
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (invertedRange) throw new Error(invertedRangeMessage);
      return crm.listInteractions(`customer_id=${customer.id}&${query}`, signal);
    },
    [crm, customer.id, query, invertedRange],
  );
  const { data, error, loading, reload } = useResource(load);
  const { results, markSaved } = useSavedFocus(data);
  const [message, setMessage] = useState("");

  function show(next: FilterValues, nextOffset?: number) {
    setMessage("");
    filters.show(next, nextOffset);
  }

  return (
    <CreatePanel
      label="Interacciones"
      title="Historial de conversaciones"
      action="Registrar interacción"
      savedMessage="Interacción registrada."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        show({});
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <InteractionForm customerId={customer.id} {...props} />}
    >
      <FilterForm
        values={values}
        submitLabel="Filtrar"
        className="mb-6"
        onChange={(next) => {
          results.current?.focus();
          show(next);
        }}
        moreActive={Boolean(values.contact_id || values.from || values.until)}
        more={
          <>
            <ContactFilter customerId={customer.id} value={values.contact_id} />
            <Field label="Desde">
              <Input type="date" name="from" defaultValue={values.from} />
            </Field>
            <Field label="Hasta">
              <Input type="date" name="until" defaultValue={values.until} />
            </Field>
          </>
        }
      >
        <label className="w-full sm:w-44">
          <span className="sr-only">Canal</span>
          <Select name="channel" defaultValue={values.channel ?? ""}>
            <option value="">Todos los canales</option>
            {Object.entries(channels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </label>
      </FilterForm>
      <SuccessMessage className="mb-4">{message}</SuccessMessage>
      <div
        ref={results}
        tabIndex={-1}
        role="group"
        aria-label="Lista de interacciones"
        className="outline-none"
      >
        {loading ? (
          <Loading />
        ) : error ? (
          <Notice onRetry={invertedRange ? undefined : reload}>{error}</Notice>
        ) : (
          data && (
            <>
              {!data.items.length ? (
                <EmptyState
                  title={
                    filtered
                      ? "No hay coincidencias"
                      : "Todavía no hay interacciones"
                  }
                  description={
                    filtered
                      ? "Cambia el canal, el contacto o las fechas."
                      : "Registra llamadas, correos, reuniones o notas para conservar el contexto de este cliente."
                  }
                />
              ) : (
                <ol>
                  {data.items.map((item) => (
                    <InteractionItem
                      key={item.id}
                      interaction={item}
                      onReload={reload}
                      onSaved={() => {
                        markSaved();
                        setMessage("Cambios guardados.");
                        reload();
                      }}
                    />
                  ))}
                </ol>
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
