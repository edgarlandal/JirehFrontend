"use client";

import { useCallback, useState } from "react";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { useCrm } from "../hooks/use-crm";
import { useListFilters, type FilterValues } from "../hooks/use-list-filters";
import { useSavedFocus } from "@/hooks/use-saved-focus";
import { activeStates } from "../labels";
import { ActiveFilter } from "./active-filter";
import { CreatePanel } from "@/components/ui/create-panel";
import { ServiceForm } from "./service-form";
import { ServiceRow } from "./service-row";

export function ServiceList() {
  const crm = useCrm();
  const canManage = useSession().role === "admin";
  const filters = useListFilters({
    search: true,
    options: { is_active: activeStates },
  });
  const { values, offset, filtered, query } = filters;
  const load = useCallback(
    (signal: AbortSignal) => crm.listServices(query, signal),
    [crm, query],
  );
  const { data, error, loading, reload } = useResource(load);
  const { results, markSaved } = useSavedFocus(data);
  const [message, setMessage] = useState("");

  function show(next: FilterValues, nextOffset?: number) {
    setMessage("");
    filters.show(next, nextOffset);
  }

  return (
    <>
      <PageHeader
        title="Servicios"
        description="Lo que ofrece el equipo, para clasificar cada ticket."
      />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <CreatePanel
          label="Servicios"
          title="Catálogo"
          action="Nuevo servicio"
          savedMessage="Servicio creado."
          canCreate={canManage}
          onSaved={() => {
            show({});
            reload();
          }}
          onReload={reload}
          form={(props) => <ServiceForm {...props} />}
        >
          <ActiveFilter
            label="Buscar servicios"
            placeholder="Nombre o categoría"
            values={values}
            onChange={(next) => {
              results.current?.focus();
              show(next);
            }}
          />
          <SuccessMessage className="mb-4">{message}</SuccessMessage>
          <div
            ref={results}
            tabIndex={-1}
            role="group"
            aria-label="Lista de servicios"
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
                          : "El catálogo está vacío"
                      }
                      description={
                        filtered
                          ? "Prueba con otro nombre o categoría, o cambia el estado."
                          : canManage
                            ? "Crea el primer servicio para poder elegirlo en los tickets."
                            : "Un administrador puede agregar los servicios del equipo."
                      }
                    />
                  ) : (
                    <ul className="divide-y border-t">
                      {data.items.map((service) => (
                        <ServiceRow
                          key={service.id}
                          service={service}
                          canManage={canManage}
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
                    onChange={(next) => show(values, next)}
                  />
                </>
              )
            )}
          </div>
        </CreatePanel>
      </div>
    </>
  );
}
