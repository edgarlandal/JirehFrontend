"use client";

import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { useResource } from "@/hooks/use-resource";

/** Optional selector of a related record. `load` must come from `useCallback`. */
export function RecordField({
  name,
  label,
  emptyLabel,
  loadingLabel,
  load,
  invalid,
}: {
  name: string;
  label: string;
  emptyLabel: string;
  loadingLabel: string;
  load: (signal: AbortSignal) => Promise<{ id: string; label: string }[]>;
  invalid: boolean;
}) {
  const { data, loading, error, reload } = useResource(load);
  return (
    <div className="space-y-3">
      <Field label={`${label} (opcional)`} invalid={invalid}>
        <Select name={name} defaultValue="" aria-busy={loading}>
          <option value="">{emptyLabel}</option>
          {data?.map((option) => (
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
