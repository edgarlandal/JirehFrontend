"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useMutation } from "@/hooks/use-mutation";
import {
  endsAfterStart,
  isWebUrl,
  type Appointment,
} from "../../domain/entities/appointment";
import { dateValue, editedDate, requiredText, textValue } from "../form-values";
import { useCrm } from "../hooks/use-crm";
import { localDateTime } from "../labels";
import { AssigneeField } from "./assignee-field";
import { ContactField } from "./contact-field";
import type { CreateFormProps } from "@/components/ui/create-panel";

export function AppointmentForm({
  customerId,
  appointment: current,
  onSaved,
  onCancel,
  onReload,
}: CreateFormProps & { customerId: string; appointment?: Appointment }) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [appointment] = useState(current);
  const title = appointment ? "Editar cita" : "Nueva cita";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data = {
        contact_id: textValue(form, "contact_id") || null,
        title: requiredText(form, "title", "Título"),
        assigned_to_id: requiredText(form, "assigned_to_id", "Responsable"),
        starts_at: appointment
          ? editedDate(form, "starts_at", appointment.starts_at)
          : dateValue(form, "starts_at"),
        ends_at: appointment
          ? editedDate(form, "ends_at", appointment.ends_at)
          : dateValue(form, "ends_at"),
        description: textValue(form, "description") || null,
        location: textValue(form, "location") || null,
        meeting_url: textValue(form, "meeting_url") || null,
      };
      if (!endsAfterStart(data.starts_at, data.ends_at))
        throw new Error(
          "La hora de término debe ser posterior a la hora de inicio.",
        );
      if (data.meeting_url && !isWebUrl(data.meeting_url))
        throw new Error(
          "El enlace de la reunión debe empezar con https:// o http://.",
        );
      if (appointment) await crm.updateAppointment(appointment, data);
      else await crm.createAppointment({ customer_id: customerId, ...data });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      aria-label={title}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">{title}</h3>
      <SaveError {...failure} onReload={onReload} />
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Título" invalid={failure.fields.includes("title")}>
          <Input
            name="title"
            autoFocus
            required
            maxLength={255}
            defaultValue={appointment?.title}
            placeholder="Motivo de la cita"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Inicio" invalid={failure.fields.includes("starts_at")}>
            <Input
              name="starts_at"
              type="datetime-local"
              required
              defaultValue={
                appointment && localDateTime(new Date(appointment.starts_at))
              }
            />
          </Field>
          <Field label="Término" invalid={failure.fields.includes("ends_at")}>
            <Input
              name="ends_at"
              type="datetime-local"
              required
              defaultValue={
                appointment && localDateTime(new Date(appointment.ends_at))
              }
            />
          </Field>
        </div>
        <ContactField
          customerId={customerId}
          invalid={failure.fields.includes("contact_id")}
          value={appointment?.contact_id}
          valueName={appointment?.contact_name}
        />
        <AssigneeField
          required
          invalid={failure.fields.includes("assigned_to_id")}
          value={appointment?.assigned_to_id}
          valueName={appointment?.assigned_to_name}
        />
        <Field
          label="Lugar (opcional)"
          invalid={failure.fields.includes("location")}
        >
          <Input
            name="location"
            maxLength={500}
            defaultValue={appointment?.location ?? ""}
          />
        </Field>
        <Field
          label="Enlace de la reunión (opcional)"
          invalid={failure.fields.includes("meeting_url")}
        >
          <Input
            name="meeting_url"
            type="url"
            maxLength={2048}
            placeholder="https://"
            defaultValue={appointment?.meeting_url ?? ""}
          />
        </Field>
        <Field
          label="Descripción (opcional)"
          invalid={failure.fields.includes("description")}
        >
          <Textarea
            name="description"
            maxLength={20000}
            defaultValue={appointment?.description ?? ""}
          />
        </Field>
        <p className="text-xs text-muted-foreground">
          Las horas corresponden a la zona horaria de tu dispositivo.
        </p>
        <div className="flex gap-3">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : appointment
                ? "Guardar cambios"
                : "Crear cita"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
