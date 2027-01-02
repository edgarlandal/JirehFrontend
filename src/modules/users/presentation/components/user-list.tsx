"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CreatePanel } from "@/components/ui/create-panel";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import { useSavedFocus } from "@/hooks/use-saved-focus";
import { useSession } from "@/modules/auth/client";
import { useUsers } from "../hooks/use-users";
import { UserForm } from "./user-form";
import { UserRow } from "./user-row";

const pageSize = 20;

export function UserList() {
  const isAdmin = useSession().role === "admin";
  return (
    <>
      <PageHeader
        title="Usuarios"
        description="Las cuentas del equipo, su rol y su acceso."
      />
      {isAdmin ? (
        <UserTeam />
      ) : (
        <Notice>Solo un administrador puede gestionar los usuarios.</Notice>
      )}
    </>
  );
}

function UserTeam() {
  const { listUsers } = useUsers();
  const router = useRouter();
  const pathname = usePathname();
  const requested = Number(useSearchParams().get("offset"));
  const offset =
    Number.isSafeInteger(requested) && requested >= 0 ? requested : 0;
  const load = useCallback(
    (signal: AbortSignal) => listUsers(offset, signal),
    [listUsers, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  const { results, markSaved } = useSavedFocus(data);
  const [message, setMessage] = useState("");

  function show(nextOffset: number) {
    setMessage("");
    router.push(nextOffset ? `${pathname}?offset=${nextOffset}` : pathname);
  }

  return (
    <div className="rounded-xl border bg-card p-5 sm:p-6">
      <CreatePanel
        label="Usuarios"
        title="Equipo"
        action="Nuevo usuario"
        savedMessage="Usuario creado como miembro del equipo. Puedes cambiar su rol en la lista."
        canCreate
        onSaved={() => {
          // The oldest accounts go first, so the new one is on the last page.
          show(Math.floor((data?.total ?? 0) / pageSize) * pageSize);
          reload();
        }}
        onReload={reload}
        form={(props) => <UserForm {...props} />}
      >
        <SuccessMessage className="mb-4">{message}</SuccessMessage>
        <div
          ref={results}
          tabIndex={-1}
          role="group"
          aria-label="Lista de usuarios"
          className="outline-none"
        >
          {loading ? (
            <Loading />
          ) : error ? (
            <Notice onRetry={reload}>{error}</Notice>
          ) : (
            data && (
              <>
                {!data.items.length ? (
                  <EmptyState
                    title="No hay usuarios en esta página"
                    description="Vuelve a la página anterior para ver al equipo."
                  />
                ) : (
                  <ul className="divide-y border-t">
                    {data.items.map((user) => (
                      <UserRow
                        key={user.id}
                        user={user}
                        onSaved={(text) => {
                          markSaved();
                          setMessage(text);
                          reload();
                        }}
                        onDeleted={() => {
                          markSaved();
                          if (data.items.length === 1 && offset)
                            show(Math.max(0, offset - pageSize));
                          else reload();
                          setMessage("Cuenta borrada.");
                        }}
                      />
                    ))}
                  </ul>
                )}
                <Pagination
                  total={data.total}
                  offset={offset}
                  limit={pageSize}
                  onChange={show}
                />
              </>
            )
          )}
        </div>
      </CreatePanel>
    </div>
  );
}
