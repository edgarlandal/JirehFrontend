"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Loading, Notice, SuccessMessage } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useResource } from "@/hooks/use-resource";
import { cn } from "@/lib/utils";
import { useCrm } from "../hooks/use-crm";
import { customerStatuses, customerTypes } from "../labels";
import { ContactPanel } from "./contact-panel";
import { CustomerActions } from "./customer-actions";
import { CustomerForm } from "./customer-form";
import { InteractionPanel } from "./interaction-panel";
import { AppointmentPanel } from "./appointment-panel";
import { TicketPanel } from "./ticket-panel";

const tabs = {
  interacciones: "Interacciones",
  citas: "Citas",
  tickets: "Tickets",
  contactos: "Contactos",
};

export function CustomerDetail({ id }: { id: string }) {
  const crm = useCrm();
  const params = useSearchParams();
  const selected = params.get("tab") ?? "interacciones";
  const tab = Object.hasOwn(tabs, selected) ? selected : "interacciones";
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const editButton = useRef<HTMLButtonElement>(null);
  const load = useCallback(
    (signal: AbortSignal) => crm.getCustomer(id, signal),
    [crm, id],
  );
  const { data: customer, loading, error, reload } = useResource(load);

  function closeForm() {
    setEditing(false);
    editButton.current?.focus();
  }

  return (
    <>
      <Link
        href="/clientes"
        className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Todos los clientes
      </Link>
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        customer && (
          <>
            <PageHeader
              title={customer.name}
              description={customerTypes[customer.customer_type]}
            >
              <CustomerActions
                customer={customer}
                editing={editing}
                editButton={editButton}
                onToggleEdit={() => {
                  setEditing(!editing);
                  setMessage("");
                }}
                onSaved={(text) => {
                  setMessage(text);
                  reload();
                }}
                onReload={reload}
              />
            </PageHeader>
            <SuccessMessage className="mb-5">
              {message}
            </SuccessMessage>
            {editing ? (
              <CustomerForm
                key={customer.updated_at}
                customer={customer}
                onSaved={() => {
                  closeForm();
                  setMessage("Cambios guardados.");
                  reload();
                }}
                onCancel={closeForm}
                onReload={reload}
              />
            ) : (
              <div className="grid items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
                <section
                  aria-label="Datos del cliente"
                  className="grid gap-5 rounded-xl border bg-card p-5 sm:grid-cols-2 xl:grid-cols-1"
                >
                  <div>
                    <p className="mb-2 text-xs text-muted-foreground">Estado</p>
                    <StatusBadge value={customer.status}>
                      {customerStatuses[customer.status]}
                    </StatusBadge>
                  </div>
                  <div>
                    <p className="mb-2 text-xs text-muted-foreground">
                      Identificador fiscal
                    </p>
                    <p className="break-words text-sm">
                      {customer.tax_id ?? "Sin registrar"}
                    </p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs text-muted-foreground">
                      Responsable
                    </p>
                    <p className="break-words text-sm">
                      {customer.assigned_to_name ?? "Sin asignar"}
                    </p>
                  </div>
                  {customer.notes && (
                    <div className="sm:col-span-2 xl:col-span-1">
                      <p className="mb-2 text-xs text-muted-foreground">
                        Notas
                      </p>
                      <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
                        {customer.notes}
                      </p>
                    </div>
                  )}
                </section>
                <div className="min-w-0 rounded-xl border bg-card p-5 pt-3 sm:px-6">
                  {customer.status === "INACTIVE" && (
                    <p className="mt-2 mb-4 rounded-lg bg-muted p-4 text-sm">
                      Este cliente está archivado. Puedes consultar su historial
                      y comentar tickets. Reactívalo para crear nuevos registros.
                    </p>
                  )}
                  <nav
                    aria-label="Seguimiento del cliente"
                    className="mb-7 flex gap-6 overflow-x-auto border-b"
                  >
                    {Object.entries(tabs).map(([key, label]) => (
                      <Link
                        key={key}
                        href={`/clientes/${id}?tab=${key}`}
                        aria-current={tab === key ? "page" : undefined}
                        className={cn(
                          "shrink-0 border-b-3 px-1 pt-2 pb-3 text-sm -outline-offset-2",
                          tab === key
                            ? "border-brand-orange font-semibold"
                            : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {label}
                      </Link>
                    ))}
                  </nav>
                  {tab === "interacciones" && (
                    <InteractionPanel
                      customer={customer}
                      onReloadCustomer={reload}
                    />
                  )}
                  {tab === "citas" && (
                    <AppointmentPanel
                      customer={customer}
                      onReloadCustomer={reload}
                    />
                  )}
                  {tab === "contactos" && (
                    <ContactPanel
                      customer={customer}
                      onReloadCustomer={reload}
                    />
                  )}
                  {tab === "tickets" && (
                    <TicketPanel
                      customer={customer}
                      onReloadCustomer={reload}
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )
      )}
    </>
  );
}
