"use client";

import { useCallback } from "react";
import { useSession } from "@/modules/auth/client";
import { useResource } from "@/hooks/use-resource";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { Notice } from "@/components/ui/feedback";
import type { User } from "../../domain/entities/user";
import { useCrm } from "../hooks/use-crm";

export function AssigneeField({
  value,
  required = false,
  customer = false,
  invalid,
}: {
  value?: string | null;
  required?: boolean;
  customer?: boolean;
  invalid?: boolean;
}) {
  const crm = useCrm();
  const user = useSession();
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (user.role !== "admin") return [user];
      const users: User[] = [];
      let offset = 0;
      while (true) {
        const page = await crm.listUsers(offset, signal);
        users.push(...page.items.filter((person) => person.is_active));
        offset += page.limit;
        if (offset >= page.total) return users;
      }
    },
    [crm, user],
  );
  const { data, loading, error, reload } = useResource(load);
  if (customer && user.role !== "admin")
    return (
      <p className="text-sm text-muted-foreground">
        Responsable: {user.firstname} {user.lastname}. Los nuevos clientes se
        asignan a tu cuenta.
      </p>
    );

  return (
    <div className="space-y-3">
      <Field
        label={`Responsable${required ? "" : " (opcional)"}`}
        invalid={invalid}
        hint={
          user.role === "admin"
            ? customer
              ? "El responsable y los administradores podrán acceder al cliente y su historial. Sin responsable, solo los administradores tendrán acceso."
              : "Asignar este seguimiento no concede acceso al cliente; el miembro debe ser también responsable del cliente."
            : "Puedes asignarte el seguimiento. Para asignar a otro miembro, contacta al administrador."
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
          {(data ?? [user]).map((person) => (
            <option key={person.id} value={person.id}>
              {person.firstname} {person.lastname}
              {person.id === user.id ? " (tú)" : ""}
            </option>
          ))}
          {value && !(data ?? [user]).some((person) => person.id === value) && (
            <option value={value}>Responsable actual</option>
          )}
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
