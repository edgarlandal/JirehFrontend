"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import { useResource } from "@/hooks/use-resource";
import { AssigneeField } from "./assignee-field";
import { useCrm, type Customer, type Priority } from "@/modules/crm/client";
import { formatDate, priorities, ticketStatuses } from "./labels";
import { requiredText, textValue } from "./form-values";

export function TicketPanel({ customer }: { customer: Customer }) {
  const crm = useCrm();
  const [creating, setCreating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listTickets(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section aria-label="Tickets">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Solicitudes y seguimiento</h2>
        {!creating && customer.status !== "INACTIVE" && (
          <Button
            variant="outline"
            onClick={() => {
              setCreating(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Nuevo ticket
          </Button>
        )}
      </div>
      {saved && (
        <p role="status" className="mb-4 text-sm text-emerald-800">
          Ticket creado.
        </p>
      )}
      {creating && (
        <TicketForm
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
                title="No hay tickets registrados"
                description="Crea un ticket para dar seguimiento a una solicitud y conservar los comentarios del equipo."
              />
            ) : (
              <ul className="divide-y border-t">
                {data.items.map((ticket) => (
                  <li key={ticket.id} className="py-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <Link
                        href={`/clientes/${customer.id}/tickets/${ticket.id}`}
                        className="min-w-0 flex-1 basis-48 break-words font-medium underline-offset-4 hover:underline"
                      >
                        {ticket.subject}
                      </Link>
                      <div className="flex flex-wrap gap-2">
                        <StatusBadge value={ticket.priority}>
                          Prioridad {priorities[ticket.priority].toLowerCase()}
                        </StatusBadge>
                        <StatusBadge value={ticket.status}>
                          {ticketStatuses[ticket.status]}
                        </StatusBadge>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 max-w-prose break-words text-sm leading-6 text-muted-foreground">
                      {ticket.description}
                    </p>
                    <time
                      dateTime={ticket.created_at}
                      className="mt-3 block text-xs text-muted-foreground"
                    >
                      {formatDate(ticket.created_at)}
                    </time>
                  </li>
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

function TicketForm({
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
      await crm.createTicket({
        customer_id: customerId,
        subject: requiredText(form, "subject", "Asunto"),
        description: requiredText(form, "description", "Descripción"),
        priority: textValue(form, "priority") as Priority,
        assigned_to_id: textValue(form, "assigned_to_id") || null,
      });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">Nuevo ticket</h3>
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <Field label="Asunto">
          <Input
            name="subject"
            required
            maxLength={255}
            placeholder="¿Qué necesita el cliente?"
          />
        </Field>
        <Field label="Descripción">
          <Textarea name="description" required maxLength={20000} />
        </Field>
        <Field label="Prioridad">
          <Select name="priority" defaultValue="NORMAL">
            {Object.entries(priorities).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <AssigneeField />
        <div className="flex gap-3">
          <Button type="submit">
            {pending ? "Guardando…" : "Crear ticket"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
