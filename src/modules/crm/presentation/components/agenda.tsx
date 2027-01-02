"use client";

import { useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import type { Appointment } from "../../domain/entities/appointment";
import { dayRange, weekOf } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { useListFilters } from "../hooks/use-list-filters";
import { appointmentStatuses, localDay } from "../labels";
import { AgendaItem } from "./agenda-item";
import { AssigneeFilter } from "./assignee-field";
import { FilterForm } from "./filter-form";

/** The API maximum, so a week rarely needs a second page. */
const pageSize = 100;

const dayFormat = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "long" });

function localDate(day: string) {
  return new Date(`${day}T00:00`);
}

/** The appointments arrive by start date, so the days stay in order. */
function groupByDay(appointments: Appointment[]) {
  const days = new Map<string, Appointment[]>();
  for (const appointment of appointments) {
    const day = localDay(new Date(appointment.starts_at));
    days.set(day, [...(days.get(day) ?? []), appointment]);
  }
  return [...days];
}

export function Agenda() {
  const crm = useCrm();
  const user = useSession();
  const filters = useListFilters({
    options: { status: appointmentStatuses },
    ids: ["assigned_to_id"],
    dates: "starts",
  });
  const { from: day = "", ...values } = filters.values;
  // The week always ends on Sunday, whatever the URL says.
  delete values.until;
  const week = weekOf(day);

  const params = new URLSearchParams(filters.query);
  const range = dayRange(week.from, week.until);
  params.set("starts_from", range.from ?? "");
  params.set("starts_until", range.until ?? "");
  params.set("order_by", "starts_at");
  params.set("order", "asc");
  params.set("limit", String(pageSize));
  const query = params.toString();

  const load = useCallback(
    (signal: AbortSignal) => crm.listAppointments(query, signal),
    [crm, query],
  );
  const { data, error, loading, reload } = useResource(load);
  const results = useRef<HTMLDivElement>(null);
  const filtered = Object.keys(values).length > 0;

  return (
    <>
      <PageHeader
        title="Agenda"
        description={
          user.role === "admin"
            ? "Las citas de todos los clientes que empiezan en la semana."
            : "Las citas de tus clientes que empiezan en la semana. Si te asignaron una cita de un cliente que no es tuyo, no aparece aquí."
        }
      />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 aria-live="polite" className="text-lg font-semibold">
            {weekFormat.formatRange(
              localDate(week.from),
              localDate(week.until),
            )}
          </h2>
          <div role="group" aria-label="Semana" className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              aria-label="Semana anterior"
              onClick={() => filters.show({ ...values, from: week.previous })}
            >
              Anterior
            </Button>
            <Button variant="outline" onClick={() => filters.show(values)}>
              Hoy
            </Button>
            <Button
              variant="outline"
              aria-label="Semana siguiente"
              onClick={() => filters.show({ ...values, from: week.next })}
            >
              Siguiente
            </Button>
          </div>
        </div>
        <FilterForm
          values={values}
          submitLabel="Filtrar"
          className="mb-6"
          onChange={(next) => {
            results.current?.focus();
            filters.show({ ...next, from: day && week.from });
          }}
          moreActive={Boolean(values.assigned_to_id)}
          more={<AssigneeFilter value={values.assigned_to_id} />}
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
        <div
          ref={results}
          tabIndex={-1}
          role="group"
          aria-label="Citas de la semana"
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
                        : "No hay citas esta semana"
                    }
                    description={
                      filtered
                        ? "Cambia el estado o el responsable, o consulta otra semana."
                        : "Consulta otra semana. Las citas se crean desde la ficha de cada cliente."
                    }
                  />
                ) : (
                  groupByDay(data.items).map(([date, appointments]) => (
                    <section key={date} className="mb-6">
                      <h3 className="border-b pb-2 text-sm font-semibold first-letter:uppercase">
                        {dayFormat.format(localDate(date))}
                      </h3>
                      <ul className="divide-y">
                        {appointments.map((appointment) => (
                          <AgendaItem
                            key={appointment.id}
                            appointment={appointment}
                          />
                        ))}
                      </ul>
                    </section>
                  ))
                )}
                <Pagination
                  total={data.total}
                  offset={filters.offset}
                  limit={pageSize}
                  onChange={(next) =>
                    filters.show({ ...values, from: day && week.from }, next)
                  }
                />
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}
