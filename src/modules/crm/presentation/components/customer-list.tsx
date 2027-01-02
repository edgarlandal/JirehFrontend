"use client";

import Link from "next/link";
import { useCallback, useRef } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { invertedRangeMessage } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { useListFilters } from "../hooks/use-list-filters";
import { customerStatuses, customerTypes } from "../labels";
import { CustomerFilters } from "./customer-filters";
import { CustomerTable } from "./customer-table";

export function CustomerList() {
  const crm = useCrm();
  const isAdmin = useSession().role === "admin";
  const { values, offset, filtered, query, invertedRange, show } =
    useListFilters({
      search: true,
      options: { status: customerStatuses, customer_type: customerTypes },
      // Everyone else only has their own customers.
      ids: isAdmin ? ["assigned_to_id"] : [],
      dates: "created",
    });
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (invertedRange) throw new Error(invertedRangeMessage);
      return crm.listCustomers(query, signal);
    },
    [crm, query, invertedRange],
  );
  const { data, loading, error, reload } = useResource(load);
  const results = useRef<HTMLDivElement>(null);

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Todo el contexto de cada relación, en un solo lugar."
      >
        <Button asChild>
          <Link href="/clientes/nuevo">
            <Plus size={16} aria-hidden="true" />
            Nuevo cliente
          </Link>
        </Button>
      </PageHeader>
      <div className="overflow-hidden rounded-xl border bg-card">
        <CustomerFilters
          values={values}
          canFilterByOwner={isAdmin}
          onChange={(next) => {
            results.current?.focus();
            show(next);
          }}
        />
        <div
          ref={results}
          tabIndex={-1}
          role="group"
          aria-label="Lista de clientes"
          className="outline-none"
        >
          {loading ? (
            <div className="px-5">
              <Loading />
            </div>
          ) : error ? (
            <div className="p-4">
              <Notice onRetry={invertedRange ? undefined : reload}>{error}</Notice>
            </div>
          ) : (
            data && (
              <>
                {!data.items.length ? (
                  <EmptyState
                    title={
                      filtered
                        ? "No hay coincidencias"
                        : "Tu primer cliente empieza aquí"
                    }
                    description={
                      filtered
                        ? "Prueba con otro nombre o cambia los filtros."
                        : "Agrega un cliente para registrar conversaciones, organizar citas y dar seguimiento a sus tickets."
                    }
                  >
                    {!filtered && (
                      <Button asChild>
                        <Link href="/clientes/nuevo">Crear primer cliente</Link>
                      </Button>
                    )}
                  </EmptyState>
                ) : (
                  <CustomerTable customers={data.items} />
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
      </div>
    </>
  );
}
