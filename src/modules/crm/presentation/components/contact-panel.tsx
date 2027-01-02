"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import type { Customer } from "../../domain/entities/customer";
import { textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { contactStates } from "../labels";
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
  const params = useSearchParams();
  const search = (params.get("search") ?? "").slice(0, 255);
  const requestedState = params.get("is_active") ?? "";
  const state = Object.hasOwn(contactStates, requestedState)
    ? requestedState
    : "";
  const requestedOffset = Number(params.get("offset"));
  const offset =
    Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
      ? requestedOffset
      : 0;
  const filtered = Boolean(search || state);
  const query = new URLSearchParams({
    customer_id: customer.id,
    limit: "20",
    offset: String(offset),
  });
  if (search) query.set("search", search);
  if (state) query.set("is_active", state);
  const queryString = query.toString();
  const load = useCallback(
    (signal: AbortSignal) => crm.listContacts(queryString, signal),
    [crm, queryString],
  );
  const { data, error, loading, reload } = useResource(load);
  const [message, setMessage] = useState("");
  const results = useRef<HTMLDivElement>(null);
  const justSaved = useRef(false);

  useEffect(() => {
    // A saved contact may no longer match the filters; its row takes the focus with it.
    if (justSaved.current && document.activeElement === document.body)
      results.current?.focus();
    justSaved.current = false;
  }, [data]);

  function show(values: { search?: string; is_active?: string; offset?: string }) {
    const next = new URLSearchParams({ tab: "contactos" });
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
    setMessage("");
    router.push(`/clientes/${customer.id}?${next}`, { scroll: false });
  }
  function filter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    results.current?.focus();
    show({
      search: textValue(form, "search"),
      is_active: textValue(form, "is_active"),
    });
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
      <form
        key={`${search}-${state}`}
        onSubmit={filter}
        role="search"
        className="mb-4 flex flex-wrap items-center gap-3"
      >
        <label className="min-w-48 flex-1">
          <span className="sr-only">Buscar contactos</span>
          <Input
            name="search"
            defaultValue={search}
            maxLength={255}
            placeholder="Nombre, apellido o correo"
          />
        </label>
        <label className="w-full sm:w-44">
          <span className="sr-only">Estado del contacto</span>
          <Select name="is_active" defaultValue={state}>
            <option value="">Todos</option>
            {Object.entries(contactStates).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        <Button type="submit" variant="outline" className="h-11">
          Buscar
        </Button>
        {filtered && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              results.current?.focus();
              show({});
            }}
          >
            Limpiar filtros
          </Button>
        )}
      </form>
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
                        justSaved.current = true;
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
