"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/modules/auth/client";
import { useMutation } from "@/hooks/use-mutation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SaveError } from "@/components/ui/feedback";
import { AssigneeField } from "./assignee-field";
import type { Customer, CustomerInput } from "../../domain/entities/customer";
import { useCrm } from "../hooks/use-crm";
import { customerTypes, openCustomerStatuses } from "../labels";
import { optionValue, requiredText, textValue } from "../form-values";

export function CustomerForm({
  customer: current,
  onSaved,
  onCancel,
  onReload,
}: {
  customer?: Customer;
  onSaved?: () => void;
  onCancel?: () => void;
  onReload?: () => void;
}) {
  const crm = useCrm();
  const user = useSession();
  const router = useRouter();
  const { run, pending, ...failure } = useMutation();
  // A reload behind the form must not hide that someone else changed the record.
  const [customer] = useState(current);
  const archived = customer?.status === "INACTIVE";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const data: CustomerInput = {
        name: requiredText(form, "name", "Nombre"),
        customer_type: optionValue(form, "customer_type", customerTypes),
        status: archived
          ? "INACTIVE"
          : optionValue(form, "status", openCustomerStatuses),
        tax_id: textValue(form, "tax_id") || null,
        notes: textValue(form, "notes") || null,
      };
      if (user.role === "admin")
        data.assigned_to_id = textValue(form, "assigned_to_id") || null;
      if (customer) {
        await crm.updateCustomer(customer, data);
        onSaved?.();
      } else {
        const created = await crm.createCustomer(data);
        router.push(`/clientes/${created.id}`);
      }
    });
  }
  return (
    <form onSubmit={submit} className="max-w-2xl space-y-6 rounded-xl border bg-card p-5 sm:p-6">
      <SaveError {...failure} onReload={onReload} />
      <fieldset disabled={pending} className="space-y-5">
        <Field
          label="Nombre del cliente"
          invalid={failure.fields.includes("name")}
        >
          <Input
            name="name"
            autoFocus={Boolean(customer)}
            required
            maxLength={255}
            defaultValue={customer?.name}
            placeholder="Nombre de la persona o empresa"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Tipo de cliente"
            invalid={failure.fields.includes("customer_type")}
          >
            <Select
              name="customer_type"
              defaultValue={customer?.customer_type ?? "COMPANY"}
            >
              {Object.entries(customerTypes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          {archived ? (
            <p className="self-center text-sm text-muted-foreground">
              Cliente archivado. Reactívalo desde su ficha para cambiar el
              estado.
            </p>
          ) : (
            <Field label="Estado" invalid={failure.fields.includes("status")}>
              <Select
                name="status"
                defaultValue={customer?.status ?? "PROSPECT"}
              >
                {Object.entries(openCustomerStatuses).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
        <Field
          label="Identificador fiscal (opcional)"
          invalid={failure.fields.includes("tax_id")}
        >
          <Input
            name="tax_id"
            maxLength={64}
            defaultValue={customer?.tax_id ?? ""}
          />
        </Field>
        <AssigneeField
          customer
          value={customer?.assigned_to_id}
          valueName={customer?.assigned_to_name}
          invalid={failure.fields.includes("assigned_to_id")}
        />
        <Field
          label="Notas (opcional)"
          invalid={failure.fields.includes("notes")}
        >
          <Textarea
            name="notes"
            maxLength={20000}
            defaultValue={customer?.notes ?? ""}
            placeholder="Contexto útil para el equipo"
          />
        </Field>
        <div className="flex flex-wrap gap-3 border-t pt-5">
          <Button type="submit">
            {pending
              ? "Guardando…"
              : customer
                ? "Guardar cambios"
                : "Crear cliente"}
          </Button>
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          ) : (
            <Button variant="outline" asChild>
              <Link href="/clientes">Cancelar</Link>
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
