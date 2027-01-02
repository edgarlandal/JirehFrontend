"use client";

import { useState } from "react";
import { MapPin, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import { useSession } from "@/modules/auth/client";
import { isWebUrl, type Appointment } from "../../domain/entities/appointment";
import { optionValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { formatDate } from "@/shared/lib/format-date";
import { appointmentStatuses, memberName } from "../labels";
import { AppointmentForm } from "./appointment-form";

export function AppointmentRow({
  appointment,
  onSaved,
  onReload,
}: {
  appointment: Appointment;
  onSaved: (message: string) => void;
  onReload: () => void;
}) {
  const crm = useCrm();
  const user = useSession();
  const { run, pending, ...failure } = useMutation();
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);
  const start = new Date(appointment.starts_at);

  if (editing)
    return (
      <li className="pt-5">
        <AppointmentForm
          customerId={appointment.customer_id}
          appointment={appointment}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved("Cambios guardados.");
          }}
          onReload={() => {
            setEditing(false);
            onReload();
          }}
        />
      </li>
    );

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
            <p className="mt-2 break-words text-xs text-muted-foreground">
              Responsable:{" "}
              {memberName(
                appointment.assigned_to_name,
                appointment.assigned_to_id === user.id,
              )}
              {appointment.contact_name &&
                ` · Contacto: ${appointment.contact_name}`}
            </p>
            {appointment.location && (
              <p className="mt-2 flex items-center gap-2 break-words text-sm text-muted-foreground">
                <MapPin size={14} aria-hidden="true" />
                {appointment.location}
              </p>
            )}
            {appointment.meeting_url && (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Video size={14} aria-hidden="true" className="shrink-0" />
                {isWebUrl(appointment.meeting_url) ? (
                  <a
                    href={appointment.meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-4"
                  >
                    Abrir enlace de la reunión
                    <span className="sr-only">
                      {" "}
                      de {appointment.title} (en otra pestaña)
                    </span>
                  </a>
                ) : (
                  <span className="min-w-0 break-all">
                    {appointment.meeting_url}
                  </span>
                )}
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
              await crm.updateAppointment(appointment, {
                status: optionValue(data, "status", appointmentStatuses),
              });
              onSaved("Estado actualizado.");
            });
          }}
          className="mt-4 flex flex-wrap gap-2"
        >
          <label>
            <span className="sr-only">Estado de {appointment.title}</span>
            <Select
              key={appointment.status}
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
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={pending}
            aria-label={`Editar ${appointment.title}`}
            // Mounts again when the form closes, which returns focus here.
            autoFocus={opened}
            onClick={() => {
              setEditing(true);
              setOpened(true);
            }}
          >
            Editar
          </Button>
        </form>
        <div className="mt-3 empty:hidden">
          <SaveError {...failure} onReload={onReload} />
        </div>
      </div>
    </li>
  );
}
