"use client";

import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { textValue } from "../form-values";
import { activeStates } from "../labels";

export interface ActiveFilterValues {
  search?: string;
  is_active?: string;
}

/** Search and state filter of the lists whose records are deactivated instead of deleted. */
export function ActiveFilter({
  label,
  placeholder,
  search,
  state,
  onChange,
}: {
  label: string;
  placeholder: string;
  search: string;
  state: string;
  onChange: (values: ActiveFilterValues) => void;
}) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onChange({
      search: textValue(form, "search"),
      is_active: textValue(form, "is_active"),
    });
  }
  return (
    <form
      key={`${search}-${state}`}
      onSubmit={submit}
      role="search"
      className="mb-4 flex flex-wrap items-center gap-3"
    >
      <label className="min-w-48 flex-1">
        <span className="sr-only">{label}</span>
        <Input
          name="search"
          defaultValue={search}
          maxLength={255}
          placeholder={placeholder}
        />
      </label>
      <label className="w-full sm:w-44">
        <span className="sr-only">Estado</span>
        <Select name="is_active" defaultValue={state}>
          <option value="">Todos</option>
          {Object.entries(activeStates).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </Select>
      </label>
      <Button type="submit" variant="outline" className="h-11">
        Buscar
      </Button>
      {(search || state) && (
        <Button type="button" variant="ghost" onClick={() => onChange({})}>
          Limpiar filtros
        </Button>
      )}
    </form>
  );
}
