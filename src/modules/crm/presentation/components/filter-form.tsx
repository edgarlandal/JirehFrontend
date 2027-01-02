"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { FilterValues } from "../hooks/use-list-filters";

/** Filters of a list. Each control is named after its key in `values`. */
export function FilterForm({
  values,
  submitLabel = "Buscar",
  onChange,
  more,
  moreActive = false,
  className,
  children,
}: {
  values: FilterValues;
  submitLabel?: string;
  onChange: (values: FilterValues) => void;
  /** Less used filters, folded unless one is active. */
  more?: ReactNode;
  moreActive?: boolean;
  className: string;
  children: ReactNode;
}) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: FilterValues = {};
    for (const [key, value] of new FormData(event.currentTarget))
      if (typeof value === "string") next[key] = value.trim();
    onChange(next);
  }
  return (
    <form
      key={JSON.stringify(values)}
      onSubmit={submit}
      role="search"
      className={className}
    >
      <div className="flex flex-wrap items-center gap-3">
        {children}
        <Button type="submit" variant="outline" className="h-11">
          {submitLabel}
        </Button>
        {Object.keys(values).length > 0 && (
          <Button type="button" variant="ghost" onClick={() => onChange({})}>
            Limpiar filtros
          </Button>
        )}
      </div>
      {more && (
        <details open={moreActive} className="mt-3">
          <summary className="w-fit cursor-pointer py-2 text-sm text-muted-foreground hover:text-foreground">
            Más filtros
          </summary>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {more}
          </div>
        </details>
      )}
    </form>
  );
}
