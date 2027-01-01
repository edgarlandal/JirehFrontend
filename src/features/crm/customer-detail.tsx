"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loading, Notice } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useResource } from "@/hooks/use-resource";
import { cn } from "@/lib/utils";
import { useCrm } from "@/modules/crm/client";
import { customerStatuses, customerTypes } from "./labels";
import { CustomerForm } from "./customer-form";
import { InteractionPanel } from "./interaction-panel";
import { AppointmentPanel } from "./appointment-panel";
import { TicketPanel } from "./ticket-panel";

const tabs = {
  interacciones: "Interacciones",
  citas: "Citas",
  tickets: "Tickets",
};

export function CustomerDetail({ id }: { id: string }) {
  const crm = useCrm();
  const params = useSearchParams();
  const selected = params.get("tab") ?? "interacciones";
  const tab = Object.hasOwn(tabs, selected) ? selected : "interacciones";
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) => crm.getCustomer(id, signal),
    [crm, id],
  );
  const { data: customer, loading, error, reload } = useResource(load);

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
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(!editing);
                  setSaved(false);
                }}
              >
                <Pencil size={15} aria-hidden="true" />
                {editing ? "Cerrar edición" : "Editar cliente"}
              </Button>
            </PageHeader>
            {saved && (
              <p role="status" className="mb-5 text-sm text-emerald-800">
                Cambios guardados.
              </p>
            )}
            {editing ? (
              <CustomerForm
                customer={customer}
                onSaved={() => {
                  setEditing(false);
                  setSaved(true);
                  reload();
                }}
                onCancel={() => setEditing(false)}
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
                      y comentar tickets. Cambia su estado al editarlo para
                      crear nuevos registros.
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
                    <InteractionPanel customer={customer} />
                  )}
                  {tab === "citas" && <AppointmentPanel customer={customer} />}
                  {tab === "tickets" && <TicketPanel customer={customer} />}
                </div>
              </div>
            )}
          </>
        )
      )}
    </>
  );
}
