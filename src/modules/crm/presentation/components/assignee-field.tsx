"use client";

import { useCallback } from "react";
import { useSession } from "@/modules/auth/client";
import { useResource } from "@/hooks/use-resource";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { Notice } from "@/components/ui/feedback";
import { loadAllPages } from "../../application/load-all-pages";
import type { AssignableUser } from "../../domain/entities/user";
import { useCrm } from "../hooks/use-crm";
import { memberName } from "../labels";
import { RecordField } from "./record-field";

export function AssigneeField({
  value,
  valueName,
  required = false,
  customer = false,
  invalid,
}: {
  value?: string | null;
  /** Shown while the team loads, or when the assignee is inactive. */
  valueName?: string | null;
  required?: boolean;
  customer?: boolean;
  invalid?: boolean;
}) {
  const crm = useCrm();
  const user = useSession();
  const canAssign = !customer || user.role === "admin";
  const load = useCallback(
    async (signal: AbortSignal): Promise<AssignableUser[]> =>
      canAssign
        ? loadAllPages((offset) => crm.listAssignableUsers(offset, signal))
        : [],
    [crm, canAssign],
  );
  const { data, loading, error, reload } = useResource(load);
  if (!canAssign)
    return (
      <p className="text-sm text-muted-foreground">
        Responsable: {user.firstname} {user.lastname}. Los nuevos clientes se
        asignan a tu cuenta.
      </p>
    );

  const team = data ?? [];
  // Always first and in this order: if the selected option moved when the team
  // arrives, the browser would reset the field and the assignee would be lost.
  const pinned = [{ id: user.id, name: `${user.firstname} ${user.lastname}` }];
  if (value && value !== user.id)
    pinned.push(
      team.find((person) => person.id === value) ?? {
        id: value,
        name: valueName ?? "Responsable actual",
      },
    );
  const options = [
    ...pinned,
    ...team.filter((person) => !pinned.some(({ id }) => id === person.id)),
  ];

  return (
    <div className="space-y-3">
      <Field
        label={`Responsable${required ? "" : " (opcional)"}`}
        invalid={invalid}
        hint={
          customer
            ? "El responsable y los administradores podrán acceder al cliente y su historial. Sin responsable, solo los administradores tendrán acceso."
            : "Asignar este seguimiento no concede acceso al cliente; el miembro debe ser también responsable del cliente."
        }
      >
        <Select
          name="assigned_to_id"
          required={required}
          defaultValue={value ?? (required ? user.id : "")}
          aria-busy={loading}
        >
          <option value="">
            {required ? "Selecciona un responsable" : "Sin asignar"}
          </option>
          {options.map((person) => (
            <option key={person.id} value={person.id}>
              {memberName(person.name, person.id === user.id)}
            </option>
          ))}
        </Select>
      </Field>
      {loading && (
        <p role="status" className="text-xs text-muted-foreground">
          Cargando equipo…
        </p>
      )}
      {error && <Notice onRetry={reload}>{error}</Notice>}
    </div>
  );
}

export function AssigneeFilter({ value }: { value?: string }) {
  const crm = useCrm();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const team = await loadAllPages((offset) =>
        crm.listAssignableUsers(offset, signal),
      );
      return team.map(({ id, name }) => ({ id, label: name }));
    },
    [crm],
  );
  return (
    <RecordField
      name="assigned_to_id"
      label="Responsable"
      emptyLabel="Todos"
      loadingLabel="Cargando equipo…"
      load={load}
      value={value}
    />
  );
}
