"use client";

import { useRef, type Ref } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SaveError } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";
import type { Customer } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";

export function CustomerActions({
  customer,
  editing,
  editButton,
  onToggleEdit,
  onSaved,
  onReload,
}: {
  customer: Customer;
  editing: boolean;
  editButton: Ref<HTMLButtonElement>;
  onToggleEdit: () => void;
  onSaved: (message: string) => void;
  onReload: () => void;
}) {
  const crm = useCrm();
  const { run, pending, ...failure } = useMutation();
  const dialog = useRef<HTMLDialogElement>(null);
  const archived = customer.status === "INACTIVE";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          ref={editButton}
          variant="outline"
          disabled={pending}
          onClick={onToggleEdit}
        >
          <Pencil size={15} aria-hidden="true" />
          {editing ? "Cerrar edición" : "Editar cliente"}
        </Button>
        {/* Hidden while editing: changing the status reloads the form and loses its text. */}
        {!editing && (
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => {
              if (!archived) dialog.current?.showModal();
              else
                void run(async () => {
                  await crm.reactivateCustomer(customer.id);
                  onSaved("Cliente reactivado.");
                });
            }}
          >
            {pending
              ? "Guardando…"
              : archived
                ? "Reactivar cliente"
                : "Archivar cliente"}
          </Button>
        )}
      </div>
      <SaveError {...failure} onReload={onReload} />
      <ConfirmDialog
        ref={dialog}
        title={`¿Archivar a ${customer.name}?`}
        action="Archivar cliente"
        onConfirm={() =>
          void run(async () => {
            await crm.archiveCustomer(customer.id);
            onSaved("Cliente archivado.");
          })
        }
      >
        No se podrán crear contactos, interacciones, citas ni tickets. Su
        historial se conserva y puedes reactivarlo después.
      </ConfirmDialog>
    </div>
  );
}
