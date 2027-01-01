"use client";

import { useCallback, useState } from "react";
import {
  Mail,
  MessageCircle,
  Phone,
  Plus,
  StickyNote,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Loading, Notice } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useMutation } from "@/hooks/use-mutation";
import { useResource } from "@/hooks/use-resource";
import { useCrm, type Channel, type Customer } from "@/modules/crm/client";
import { channels, formatDate, localDateTime } from "./labels";
import { dateValue, requiredText, textValue } from "./form-values";

const channelIcons: Record<Channel, LucideIcon> = {
  CALL: Phone,
  EMAIL: Mail,
  WHATSAPP: MessageCircle,
  MEETING: Users,
  NOTE: StickyNote,
};

export function InteractionPanel({ customer }: { customer: Customer }) {
  const crm = useCrm();
  const [creating, setCreating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.listInteractions(customer.id, offset, signal),
    [crm, customer.id, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section aria-label="Interacciones">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Historial de conversaciones</h2>
        {!creating && customer.status !== "INACTIVE" && (
          <Button
            variant="outline"
            onClick={() => {
              setCreating(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Registrar interacción
          </Button>
        )}
      </div>
      {saved && (
        <p role="status" className="mb-4 text-sm text-emerald-800">
          Interacción registrada.
        </p>
      )}
      {creating && (
        <InteractionForm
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
                title="Todavía no hay interacciones"
                description="Registra llamadas, correos, reuniones o notas para conservar el contexto de este cliente."
              />
            ) : (
              <ol>
                {data.items.map((item) => {
                  const Icon = channelIcons[item.channel];
                  return (
                    <li key={item.id} className="group relative pb-7 pl-13">
                      <span
                        aria-hidden="true"
                        className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-border group-last:hidden"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-0 flex size-9 items-center justify-center rounded-full bg-accent text-brand-cobalt"
                      >
                        <Icon size={16} />
                      </span>
                      <div className="mb-1 flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="text-sm font-medium">
                          {channels[item.channel]}
                        </h3>
                        <time
                          dateTime={item.occurred_at}
                          className="text-xs text-muted-foreground"
                        >
                          {formatDate(item.occurred_at)}
                        </time>
                      </div>
                      <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
                        {item.summary}
                      </p>
                    </li>
                  );
                })}
              </ol>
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

function InteractionForm({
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
  const [initialDate] = useState(localDateTime);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await crm.createInteraction({
        customer_id: customerId,
        channel: textValue(form, "channel") as Channel,
        summary: requiredText(form, "summary", "Resumen"),
        occurred_at: dateValue(form, "occurred_at"),
      });
      onSaved();
    });
  }
  return (
    <form
      onSubmit={submit}
      className="mb-8 max-w-2xl space-y-5 rounded-lg border bg-background p-5"
    >
      <h3 className="font-medium">Registrar interacción</h3>
      {error && <Notice>{error}</Notice>}
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Canal">
            <Select name="channel" defaultValue="CALL">
              {Object.entries(channels).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Fecha y hora">
            <Input
              type="datetime-local"
              name="occurred_at"
              required
              defaultValue={initialDate}
            />
          </Field>
        </div>
        <Field label="Resumen">
          <Textarea
            name="summary"
            required
            maxLength={20000}
            placeholder="¿Qué conversaron y cuál es el siguiente paso?"
          />
        </Field>
        <div className="flex gap-3">
          <Button type="submit">
            {pending ? "Guardando…" : "Guardar interacción"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
