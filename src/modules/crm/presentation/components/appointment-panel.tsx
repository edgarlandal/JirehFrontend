"use client";

import { useCallback, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/modules/auth/client";
import { AssigneeField } from "./assignee-field";
import { useCrm, type Appointment, type AppointmentStatus, type Customer } from "@/modules/crm/client";
import { appointmentStatuses, formatDate } from "./labels";
import { dateValue, requiredText, textValue } from "./form-values";

export function AppointmentPanel({ customer }: { customer: Customer }) {
  const crm = useCrm();
  const [creating, setCreating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listAppointments(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section aria-label="Citas">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Agenda del cliente</h2>
        {!creating && customer.status !== "INACTIVE" && (
          <Button
            variant="outline"
            onClick={() => {
              setCreating(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Nueva cita
          </Button>
        )}
      </div>
      {saved && (
        <p role="status" className="mb-4 text-sm text-emerald-800">
          Cita creada.
        </p>
      )}
      {creating && (
        <AppointmentForm
          customerId={customer.id}
          onCancel={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setSaved(true);
            setOffset(0);
            reload();
          }}
        />
      )}
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        data && (
          <>
            {!data.items.length ? (
              <EmptyState
                title="No hay citas registradas"
                description="Agenda la próxima reunión y asigna un responsable para darle seguimiento."
              />
            ) : (
              <ul className="divide-y border-t">
                {data.items.map((appointment) => (
                  <AppointmentRow
                    key={appointment.id}
                    appointment={appointment}
                    onSaved={reload}
                  />
                ))}
              </ul>
            )}
            <Pagination
              total={data.total}
              offset={offset}
              onChange={setOffset}
            />
          </>
        )
      )}
    </section>
  );
}

function AppointmentRow({
  appointment,
  onSaved,
}: {
  appointment: Appointment;
  onSaved: () => void;
}) {
  const crm = useCrm();
  const user = useSession();
  const { run, pending, error } = useMutation();
  const start = new Date(appointment.starts_at);
  return (
    <li className="flex gap-4 py-5 sm:gap-5">
      <div
        aria-hidden="true"
        className="h-fit w-14 shrink-0 rounded-lg bg-brand-navy py-2 text-center text-brand-off-white"
      >
        <span className="block text-2xl font-semibold leading-7 tabular-nums">
          {start.getDate()}
        </span>
        <span className="block text-xs">
          {start.toLocaleDateString("es-MX", { month: "short" })}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 basis-48">
            <h3 className="break-words font-medium">{appointment.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              <time dateTime={appointment.starts_at}>
                {formatDate(appointment.starts_at)}
              </time>{" "}
              —{" "}
              <time dateTime={appointment.ends_at}>
                {formatDate(appointment.ends_at)}
              </time>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Responsable:{" "}
              {appointment.assigned_to_id === user.id
                ? `${user.firstname} ${user.lastname} (tú)`
                : "Miembro del equipo"}
            </p>
            {appointment.location && (
              <p className="mt-2 flex items-center gap-2 break-words text-sm text-muted-foreground">
                <MapPin size={14} aria-hidden="true" />
                {appointment.location}
              </p>
            )}
            {appointment.description && (
              <p className="mt-3 max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
                {appointment.description}
              </p>
            )}
          </div>
          <StatusBadge value={appointment.status}>
            {appointmentStatuses[appointment.status]}
          </StatusBadge>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void run(async () => {
              await crm.updateAppointmentStatus(
                appointment.id,
                textValue(data, "status") as AppointmentStatus,
              );
              onSaved();
            });
          }}
          className="mt-4 flex flex-wrap gap-2"
        >
          <label>
            <span className="sr-only">Estado de {appointment.title}</span>
            <Select
              name="status"
              defaultValue={appointment.status}
              disabled={pending}
              className="w-auto"
            >
              {Object.entries(appointmentStatuses).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <Button
            type="submit"
            variant="outline"
            className="h-11"
            disabled={pending}
          >
            {pending ? "Guardando…" : "Actualizar estado"}
          </Button>
        </form>
        {error && (
          <div className="mt-3">
            <Notice>{error}</Notice>
          </div>
        )}
      </div>
    </li>
  );
}

function AppointmentForm({
  customerId,
  onSaved,
  onCancel,
}: {
  customerId: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const crm = useCrm();
  const { run, pending, error } = useMutation();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const startsAt = dateValue(form, "starts_at");
      const endsAt = dateValue(form, "ends_at");
      if (endsAt <= startsAt)
        throw new Error(
          "La hora de término debe ser posterior a la hora de inicio.",
        );
      await crm.createAppointment({
        customer_id: customerId,
        title: requiredText(form, "title", "Título"),
        assigned_to_id: requiredText(form, "assigned_to_id", "Responsable"),
        starts_at: startsAt,
        ends_at: endsAt,
        description: textValue(form, "description") || null,
        location: textValue(form, "location") || null,
      });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">Nueva cita</h3>
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Título">
          <Input
            name="title"
            required
            maxLength={255}
            placeholder="Motivo de la cita"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Inicio">
            <Input name="starts_at" type="datetime-local" required />
          </Field>
          <Field label="Término">
            <Input name="ends_at" type="datetime-local" required />
          </Field>
        </div>
        <AssigneeField required />
        <Field label="Lugar (opcional)">
          <Input name="location" maxLength={500} />
        </Field>
        <Field label="Descripción (opcional)">
          <Textarea name="description" maxLength={20000} />
        </Field>
        <p className="text-xs text-muted-foreground">
          Las horas corresponden a la zona horaria de tu dispositivo.
        </p>
        <div className="flex gap-3">
          <Button type="submit">{pending ? "Guardando…" : "Crear cita"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
