"use client";

import { Search } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import type { FilterValues } from "../hooks/use-list-filters";
import { customerStatuses, customerTypes } from "../labels";
import { AssigneeFilter } from "./assignee-field";
import { FilterForm } from "./filter-form";

export function CustomerFilters({
  values,
  canFilterByOwner,
  onChange,
}: {
  values: FilterValues;
  canFilterByOwner: boolean;
  onChange: (values: FilterValues) => void;
}) {
  return (
    <FilterForm
      values={values}
      onChange={onChange}
      className="border-b p-4"
      moreActive={["customer_type", "assigned_to_id", "from", "until"].some(
        (key) => values[key],
      )}
      more={
        <>
          <Field label="Tipo de cliente">
            <Select
              name="customer_type"
              defaultValue={values.customer_type ?? ""}
            >
              <option value="">Todos</option>
              {Object.entries(customerTypes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          {canFilterByOwner && <AssigneeFilter value={values.assigned_to_id} />}
          <Field label="Alta desde">
            <Input type="date" name="from" defaultValue={values.from} />
          </Field>
          <Field label="Alta hasta">
            <Input type="date" name="until" defaultValue={values.until} />
          </Field>
        </>
      }
    >
      <label className="relative min-w-48 flex-1">
        <span className="sr-only">Buscar clientes</span>
        <Search
          size={17}
          className="absolute top-3.5 left-3 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          name="search"
          defaultValue={values.search}
          maxLength={255}
          placeholder="Buscar por nombre o identificador fiscal"
          className="pl-10"
        />
      </label>
      <label className="w-full sm:w-44">
        <span className="sr-only">Estado del cliente</span>
        <Select name="status" defaultValue={values.status ?? ""}>
          <option value="">Todos los estados</option>
          {Object.entries(customerStatuses).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </label>
    </FilterForm>
  );
}
