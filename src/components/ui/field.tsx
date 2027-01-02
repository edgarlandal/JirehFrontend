import { cloneElement, useId, type ReactElement } from "react";

interface ControlProps {
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

export function Field({
  label,
  hint,
  invalid = false,
  children,
}: {
  label: string;
  hint?: string;
  invalid?: boolean;
  children: ReactElement<ControlProps>;
}) {
  const errorId = useId();
  const describedBy = [children.props["aria-describedby"], invalid && errorId]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="grid gap-2">
      <label className="grid gap-2 text-sm font-medium">
        <span>{label}</span>
        {cloneElement(children, {
          "aria-invalid": invalid || undefined,
          "aria-describedby": describedBy || undefined,
        })}
        {hint && (
          <span className="text-xs font-normal leading-5 text-muted-foreground">
            {hint}
          </span>
        )}
      </label>
      {invalid && (
        <p id={errorId} className="text-xs text-red-800">
          Revisa este campo.
        </p>
      )}
    </div>
  );
}
