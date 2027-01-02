"use client";

import { useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SaveError } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";

/** Edit, deactivate and reactivate buttons of a row. */
export function ActiveActions({
  target,
  active,
  focusEdit,
  action,
  onEdit,
  onToggle,
  onReload,
  children,
}: {
  /** Completes the sentence "Editar…", such as "a Ana López". */
  target: string;
  active: boolean;
  focusEdit: boolean;
  /** Text of the button that confirms the deactivation. */
  action: string;
  onEdit: () => void;
  onToggle: (active: boolean) => Promise<void>;
  onReload: () => void;
  children: ReactNode;
}) {
  const { run, pending, ...failure } = useMutation();
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          aria-label={`Editar ${target}`}
          // Mounts again when the form closes, which returns focus here.
          autoFocus={focusEdit}
          disabled={pending}
          onClick={onEdit}
        >
          Editar
        </Button>
        {/* One button for both actions, so it keeps focus when the status changes. */}
        <Button
          variant="outline"
          aria-label={`${active ? "Desactivar" : "Reactivar"} ${target}`}
          disabled={pending}
          onClick={() => {
            if (active) dialog.current?.showModal();
            else void run(() => onToggle(true));
          }}
        >
          {pending ? "Guardando…" : active ? "Desactivar" : "Reactivar"}
        </Button>
      </div>
      <div className="mt-3 empty:hidden">
        <SaveError {...failure} onReload={onReload} />
      </div>
      <ConfirmDialog
        ref={dialog}
        title={`¿Desactivar ${target}?`}
        action={action}
        onConfirm={() => void run(() => onToggle(false))}
      >
        {children}
      </ConfirmDialog>
    </>
  );
}
