"use client";

import { useCallback } from "react";
import { loadAllPages } from "../../application/load-all-pages";
import { useCrm } from "../hooks/use-crm";
import { RecordField } from "./record-field";

function useServiceOptions(filter: string) {
  const crm = useCrm();
  return useCallback(
    async (signal: AbortSignal) => {
      const services = await loadAllPages((offset) =>
        crm.listServices(`${filter}limit=100&offset=${offset}`, signal),
      );
      return services.map(({ id, name }) => ({ id, label: name }));
    },
    [crm, filter],
  );
}

/** Service of a ticket. The API only accepts active ones, but keeps the one already linked. */
export function ServiceField({
  invalid,
  value,
  valueName,
}: {
  invalid: boolean;
  value?: string | null;
  valueName?: string | null;
}) {
  const load = useServiceOptions("is_active=true&");
  return (
    <RecordField
      name="service_id"
      label="Servicio (opcional)"
      emptyLabel="Sin servicio"
      loadingLabel="Cargando servicios…"
      load={load}
      invalid={invalid}
      value={value}
      valueName={valueName}
    />
  );
}

/** Includes inactive services, because there may be tickets with them. */
export function ServiceFilter({ value }: { value?: string }) {
  const load = useServiceOptions("");
  return (
    <RecordField
      name="service_id"
      label="Servicio"
      emptyLabel="Todos"
      loadingLabel="Cargando servicios…"
      load={load}
      value={value}
    />
  );
}
