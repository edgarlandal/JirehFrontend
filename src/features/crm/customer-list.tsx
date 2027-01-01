"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Building2, Plus, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { useResource } from "@/hooks/use-resource";
import { useCrm } from "@/modules/crm/client";
import { customerStatuses, customerTypes } from "./labels";

export function CustomerList() {
  const crm = useCrm();
  const params = useSearchParams();
  const router = useRouter();
  const search = (params.get("search") ?? "").slice(0, 255);
  const requestedStatus = params.get("status") ?? "";
  const status = Object.hasOwn(customerStatuses, requestedStatus)
    ? requestedStatus
    : "";
  const requestedOffset = Number(params.get("offset"));
  const offset =
    Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
      ? requestedOffset
      : 0;
  const query = new URLSearchParams({ limit: "20", offset: String(offset) });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  const queryString = query.toString();
  const load = useCallback(
    (signal: AbortSignal) => crm.listCustomers(queryString, signal),
    [crm, queryString],
  );
  const { data, loading, error, reload } = useResource(load);

  function changePage(nextOffset: number) {
    const next = new URLSearchParams(params);
    next.set("offset", String(nextOffset));
    router.push(`/clientes?${next}`);
  }
  function filter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    const value = String(form.get("search") ?? "").trim();
    if (value) next.set("search", value);
    if (form.get("status")) next.set("status", String(form.get("status")));
    router.push(`/clientes?${next}`);
  }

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
        <form
          key={`${search}-${status}`}
          onSubmit={filter}
          className="flex flex-wrap items-center gap-3 border-b p-4"
        >
          <label className="relative min-w-48 flex-1">
            <span className="sr-only">Buscar clientes</span>
            <Search
              size={17}
              className="absolute top-3.5 left-3 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              name="search"
              defaultValue={search}
              maxLength={255}
              placeholder="Buscar por nombre o identificador fiscal"
              className="pl-10"
            />
          </label>
          <label className="w-full sm:w-44">
            <span className="sr-only">Estado del cliente</span>
            <Select name="status" defaultValue={status}>
              <option value="">Todos los estados</option>
              {Object.entries(customerStatuses).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <Button type="submit" variant="outline" className="h-11">
            Buscar
          </Button>
          {(search || status) && (
            <Button variant="ghost" asChild>
              <Link href="/clientes">Limpiar filtros</Link>
            </Button>
          )}
        </form>
        {loading ? (
          <div className="px-5">
            <Loading />
          </div>
        ) : error ? (
          <div className="p-4">
            <Notice onRetry={reload}>{error}</Notice>
          </div>
        ) : (
          data && (
            <>
              {!data.items.length ? (
                <EmptyState
                  title={
                    search || status
                      ? "No hay coincidencias"
                      : "Tu primer cliente empieza aquí"
                  }
                  description={
                    search || status
                      ? "Prueba con otro nombre o cambia los filtros de búsqueda."
                      : "Agrega un cliente para registrar conversaciones, organizar citas y dar seguimiento a sus tickets."
                  }
                >
                  {!(search || status) && (
                    <Button asChild>
                      <Link href="/clientes/nuevo">Crear primer cliente</Link>
                    </Button>
                  )}
                </EmptyState>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">
                      Clientes accesibles para tu cuenta
                    </caption>
                    <thead className="border-b bg-muted text-xs text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-5 py-3 font-medium">
                          Cliente
                        </th>
                        <th
                          scope="col"
                          className="hidden px-5 py-3 font-medium sm:table-cell"
                        >
                          Tipo
                        </th>
                        <th scope="col" className="px-5 py-3 font-medium">
                          Estado
                        </th>
                        <th scope="col" className="px-4 py-3">
                          <span className="sr-only">Abrir</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.items.map((customer) => (
                        <tr key={customer.id} className="hover:bg-accent/50">
                          <td className="max-w-xs px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className="hidden size-9 shrink-0 items-center justify-center rounded-md bg-accent text-brand-cobalt sm:flex"
                              >
                                {customer.customer_type === "COMPANY" ? (
                                  <Building2 size={18} />
                                ) : (
                                  <User size={18} />
                                )}
                              </span>
                              <div className="min-w-0">
                                <Link
                                  href={`/clientes/${customer.id}`}
                                  className="block break-words font-medium underline-offset-4 hover:underline"
                                >
                                  {customer.name}
                                </Link>
                                <p className="mt-1 break-words text-xs text-muted-foreground">
                                  {customer.tax_id ??
                                    "Sin identificador fiscal"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">
                            {customerTypes[customer.customer_type]}
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge value={customer.status}>
                              {customerStatuses[customer.status]}
                            </StatusBadge>
                          </td>
                          <td className="px-3 py-3">
                            <Button asChild variant="ghost" size="icon">
                              <Link
                                href={`/clientes/${customer.id}`}
                                aria-label={`Abrir ${customer.name}`}
                              >
                                <ArrowUpRight size={17} />
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pagination
                total={data.total}
                offset={offset}
                onChange={changePage}
              />
            </>
          )
        )}
      </div>
    </>
  );
}
