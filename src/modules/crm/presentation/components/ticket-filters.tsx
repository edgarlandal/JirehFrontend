"use client";

import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import type { FilterValues } from "../hooks/use-list-filters";
import { priorities, ticketStatuses } from "../labels";
import { AssigneeFilter } from "./assignee-field";
import { ContactFilter } from "./contact-field";
import { FilterForm } from "./filter-form";
import { ServiceFilter } from "./service-field";

export function TicketFilters({
  customerId,
  values,
  onChange,
}: {
  /** Contacts belong to a customer, so without one they are not offered. */
  customerId?: string;
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}) {
  return (
    <FilterForm
      values={values}
      onChange={onChange}
      className="mb-6"
      moreActive={[
        "priority",
        "assigned_to_id",
        "contact_id",
        "service_id",
      ].some((key) => values[key])}
      more={
        <>
          <Field label="Prioridad">
            <Select name="priority" defaultValue={values.priority ?? ""}>
              <option value="">Todas</option>
              {Object.entries(priorities).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <AssigneeFilter value={values.assigned_to_id} />
          {customerId && (
            <ContactFilter customerId={customerId} value={values.contact_id} />
          )}
          <ServiceFilter value={values.service_id} />
        </>
      }
    >
      <label className="min-w-48 flex-1">
        <span className="sr-only">Buscar por asunto</span>
        <Input
          name="search"
          defaultValue={values.search}
          maxLength={255}
          placeholder="Buscar por asunto"
        />
      </label>
      <label className="w-full sm:w-44">
        <span className="sr-only">Estado del ticket</span>
        <Select name="status" defaultValue={values.status ?? ""}>
          <option value="">Todos los estados</option>
          {Object.entries(ticketStatuses).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </label>
    </FilterForm>
  );
}
