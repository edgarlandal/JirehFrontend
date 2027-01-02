"use client";

import { useCallback } from "react";
import { loadAllPages } from "../../application/load-all-pages";
import { useCrm } from "../hooks/use-crm";
import { RecordField } from "./record-field";

/** Service for a new ticket. The API only accepts the active ones. */
export function ServiceField({ invalid }: { invalid: boolean }) {
  const crm = useCrm();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const services = await loadAllPages((offset) =>
        crm.listServices(`is_active=true&limit=100&offset=${offset}`, signal),
      );
      return services.map(({ id, name }) => ({ id, label: name }));
    },
    [crm],
  );
  return (
    <RecordField
      name="service_id"
      label="Servicio (opcional)"
      emptyLabel="Sin servicio"
      loadingLabel="Cargando servicios…"
      load={load}
      invalid={invalid}
    />
  );
}
