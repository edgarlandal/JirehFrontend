"use client";

import { Input, Select } from "@/components/ui/input";
import type { FilterValues } from "../hooks/use-list-filters";
import { activeStates } from "../labels";
import { FilterForm } from "./filter-form";

/** Search and state filter of the lists whose records are deactivated instead of deleted. */
export function ActiveFilter({
  label,
  placeholder,
  values,
  onChange,
}: {
  label: string;
  placeholder: string;
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}) {
  return (
    <FilterForm values={values} onChange={onChange} className="mb-4">
      <label className="min-w-48 flex-1">
        <span className="sr-only">{label}</span>
        <Input
          name="search"
          defaultValue={values.search}
          maxLength={255}
          placeholder={placeholder}
        />
      </label>
      <label className="w-full sm:w-44">
        <span className="sr-only">Estado</span>
        <Select name="is_active" defaultValue={values.is_active ?? ""}>
          <option value="">Todos</option>
          {Object.entries(activeStates).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </Select>
      </label>
    </FilterForm>
  );
}
