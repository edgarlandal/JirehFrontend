"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Notice } from "@/components/ui/feedback";
import { useMutation } from "@/hooks/use-mutation";
import type { User } from "../../domain/entities/user";
import { useUsers } from "../hooks/use-users";

type Action = "role" | "deactivate" | "delete";

export function UserActions({
  user,
  isSelf,
  focusEdit,
  onEdit,
  onSaved,
  onDeleted,
}: {
  user: User;
  isSelf: boolean;
  focusEdit: boolean;
  onEdit: () => void;
  onSaved: (message: string) => void;
  onDeleted: () => void;
}) {
  const { updateUser, deleteUser } = useUsers();
  const { run, pending, error, conflict } = useMutation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<Action>("role");
  const name = `${user.firstname} ${user.lastname}`;
  const isAdmin = user.role === "admin";

  const confirmations: Record<
    Action,
    { title: string; action: string; text: string; save: () => Promise<void> }
  > = {
    role: {
      title: isAdmin
        ? `¿Quitar a ${name} el rol de administrador?`
        : `¿Hacer administrador a ${name}?`,
      action: isAdmin ? "Quitar administrador" : "Hacer administrador",
      text: isAdmin
        ? `Solo verá los clientes que tenga asignados${isSelf ? ", y tú dejarás de ver esta página" : ""}.`
        : "Podrá ver y cambiar todos los clientes, el catálogo y los usuarios.",
      save: async () => {
        await updateUser(user.id, { role: isAdmin ? "user" : "admin" });
        onSaved("Rol actualizado.");
      },
    },
    deactivate: {
      title: `¿Desactivar la cuenta de ${name}?`,
      action: "Desactivar cuenta",
      text: isSelf
        ? "Tu sesión se cerrará y otro administrador tendrá que reactivarla."
        : "No podrá entrar ni recibir asignaciones nuevas. Su historial se conserva y puedes reactivarla después.",
      save: async () => {
        await updateUser(user.id, { is_active: false });
        onSaved("Cuenta desactivada.");
      },
    },
    delete: {
      title: `¿Borrar la cuenta de ${name}?`,
      action: "Borrar cuenta",
      text: "Es definitivo. Solo se pueden borrar las cuentas sin historial.",
      save: async () => {
        await deleteUser(user.id);
        onDeleted();
      },
    },
  };
  const current = confirmations[action];

  function ask(next: Action) {
    setAction(next);
    dialog.current?.showModal();
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          aria-label={`Editar a ${name}`}
          // Mounts again when the form closes, which returns focus here.
          autoFocus={focusEdit}
          disabled={pending}
          onClick={onEdit}
        >
          Editar
        </Button>
        <Button
          variant="outline"
          aria-label={`${confirmations.role.action} a ${name}`}
          disabled={pending}
          onClick={() => ask("role")}
        >
          {confirmations.role.action}
        </Button>
        <Button
          variant="outline"
          aria-label={`${user.is_active ? "Desactivar" : "Reactivar"} a ${name}`}
          disabled={pending}
          onClick={() => {
            if (user.is_active) ask("deactivate");
            else
              void run(async () => {
                await updateUser(user.id, { is_active: true });
                onSaved("Cuenta reactivada.");
              });
          }}
        >
          {user.is_active ? "Desactivar" : "Reactivar"}
        </Button>
        {/* Deleting yourself here would end the session halfway; /perfil handles it. */}
        {!isSelf && (
          <Button
            variant="outline"
            aria-label={`Borrar a ${name}`}
            disabled={pending}
            onClick={() => ask("delete")}
          >
            Borrar
          </Button>
        )}
      </div>
      <div className="mt-3 empty:hidden">
        {error && (
          <Notice
            retryLabel="Desactivar cuenta"
            onRetry={
              action === "delete" && conflict && user.is_active
                ? () => ask("deactivate")
                : undefined
            }
          >
            {error}
          </Notice>
        )}
      </div>
      <ConfirmDialog
        ref={dialog}
        title={current.title}
        action={current.action}
        onConfirm={() => void run(current.save)}
      >
        {current.text}
      </ConfirmDialog>
    </>
  );
}
