"use client";

import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { useResource } from "@/hooks/use-resource";

interface RecordOption {
  id: string;
  label: string;
}

/** Selector of a related record. `load` must come from `useCallback`. */
export function RecordField({
  name,
  label,
  emptyLabel,
  loadingLabel,
  load,
  invalid,
  value,
  valueName,
}: {
  name: string;
  label: string;
  emptyLabel: string;
  loadingLabel: string;
  load: (signal: AbortSignal) => Promise<RecordOption[]>;
  invalid?: boolean;
  value?: string | null;
  /** Shown while the options load, or when the current record is no longer one of them. */
  valueName?: string | null;
}) {
  const { data, loading, error, reload } = useResource(load);
  const options = (data ?? []).filter((option) => option.id !== value);
  // Always first: if the selected option moved when the rest arrive, the browser
  // would reset the field.
  if (value)
    options.unshift({
      id: value,
      label:
        data?.find((option) => option.id === value)?.label ??
        valueName ??
        "Selección actual",
    });
  return (
    <div className="space-y-3">
      <Field label={label} invalid={invalid}>
        <Select name={name} defaultValue={value ?? ""} aria-busy={loading}>
          <option value="">{emptyLabel}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      {loading && (
        <p role="status" className="text-xs text-muted-foreground">
          {loadingLabel}
        </p>
      )}
      {error && <Notice onRetry={reload}>{error}</Notice>}
    </div>
  );
}
