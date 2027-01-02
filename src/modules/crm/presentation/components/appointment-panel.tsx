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
import { appointmentStatuses } from "../labels";
import { AppointmentForm } from "./appointment-form";
import { AppointmentRow } from "./appointment-row";
import { AssigneeFilter } from "./assignee-field";
import { ContactFilter } from "./contact-field";
import { CreatePanel } from "@/components/ui/create-panel";
import { FilterForm } from "./filter-form";

export function AppointmentPanel({
  customer,
  onReloadCustomer,
}: {
  customer: Customer;
  onReloadCustomer: () => void;
}) {
  const crm = useCrm();
  const filters = useListFilters({
    options: { status: appointmentStatuses },
    ids: ["assigned_to_id", "contact_id"],
    dates: "starts",
    tab: "citas",
  });
  const { values, offset, filtered, query, invertedRange } = filters;
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (invertedRange) throw new Error(invertedRangeMessage);
      // Latest start first: the next appointments must not end up on the last page.
      return crm.listAppointments(
        `customer_id=${customer.id}&order_by=starts_at&order=desc&${query}`,
        signal,
      );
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
      label="Citas"
      title="Agenda del cliente"
      action="Nueva cita"
      savedMessage="Cita creada."
      canCreate={customer.status !== "INACTIVE"}
      onSaved={() => {
        show({});
        reload();
      }}
      onReload={onReloadCustomer}
      form={(props) => <AppointmentForm customerId={customer.id} {...props} />}
    >
      <FilterForm
        values={values}
        submitLabel="Filtrar"
        className="mb-6"
        onChange={(next) => {
          results.current?.focus();
          show(next);
        }}
        moreActive={["assigned_to_id", "contact_id", "from", "until"].some(
          (key) => values[key],
        )}
        more={
          <>
            <AssigneeFilter value={values.assigned_to_id} />
            <ContactFilter customerId={customer.id} value={values.contact_id} />
            <Field label="Inicio desde">
              <Input type="date" name="from" defaultValue={values.from} />
            </Field>
            <Field label="Inicio hasta">
              <Input type="date" name="until" defaultValue={values.until} />
            </Field>
          </>
        }
      >
        <label className="w-full sm:w-44">
          <span className="sr-only">Estado de la cita</span>
          <Select name="status" defaultValue={values.status ?? ""}>
            <option value="">Todos los estados</option>
            {Object.entries(appointmentStatuses).map(([key, label]) => (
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
        aria-label="Lista de citas"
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
                      : "No hay citas registradas"
                  }
                  description={
                    filtered
                      ? "Cambia el estado, el responsable, el contacto o las fechas."
                      : "Agenda la próxima reunión y asigna un responsable para darle seguimiento."
                  }
                />
              ) : (
                <ul className="divide-y border-t">
                  {data.items.map((appointment) => (
                    <AppointmentRow
                      key={appointment.id}
                      appointment={appointment}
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
  );
}
