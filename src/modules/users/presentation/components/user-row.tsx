"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import { roles, useReloadSession, useSession } from "@/modules/auth/client";
import { formatDate } from "@/shared/lib/format-date";
import type { User } from "../../domain/entities/user";
import { UserActions } from "./user-actions";
import { UserForm } from "./user-form";

export function UserRow({
  user,
  onSaved,
  onDeleted,
}: {
  user: User;
  onSaved: (message: string) => void;
  onDeleted: () => void;
}) {
  const isSelf = useSession().id === user.id;
  const reloadSession = useReloadSession();
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);

  function saved(message: string) {
    // The menu and the permissions of this screen depend on the own account.
    if (isSelf) reloadSession();
    onSaved(message);
  }

  if (editing)
    return (
      <li className="pt-5">
        <UserForm
          user={user}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            saved("Cambios guardados.");
          }}
        />
      </li>
    );

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="break-words font-medium">
            {user.firstname} {user.lastname}
            {isSelf && " (tú)"}
          </h3>
          <p className="mt-1 break-all text-sm text-muted-foreground">
            {user.email}
          </p>
        </div>
        <StatusBadge value={user.is_active ? "ACTIVE" : "INACTIVE"}>
          {user.is_active ? "Activo" : "Desactivado"}
        </StatusBadge>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {roles[user.role]} · Último acceso:{" "}
        {user.last_login_at ? (
          <time dateTime={user.last_login_at}>
            {formatDate(user.last_login_at)}
          </time>
        ) : (
          "nunca"
        )}
      </p>
      <UserActions
        user={user}
        isSelf={isSelf}
        focusEdit={opened}
        onEdit={() => {
          setEditing(true);
          setOpened(true);
        }}
        onSaved={saved}
        onDeleted={onDeleted}
      />
    </li>
  );
}
