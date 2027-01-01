import type { ReactNode } from "react";
import { AlertCircle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export function Notice({
  children,
  onRetry,
  retryLabel = "Reintentar",
}: {
  children: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-800"
    >
      <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
      {onRetry && (
        <Button type="button" variant="outline" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
/** Result of a failed save. A conflict offers to reload the record when the caller can. */
export function SaveError({
  error,
  conflict,
  dismiss,
  onReload,
}: {
  error: string | null;
  conflict: boolean;
  dismiss: () => void;
  onReload?: () => void;
}) {
  if (!error) return null;
  if (!conflict || !onReload) return <Notice>{error}</Notice>;
  return (
    <Notice
      retryLabel="Recargar"
      onRetry={() => {
        dismiss();
        onReload();
      }}
    >
      {error} Al recargar se perderán los cambios sin guardar.
    </Notice>
  );
}

/** Stays mounted while empty so screen readers announce the message when it appears. */
export function SuccessMessage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role="status"
      className={cn("text-sm text-emerald-800 empty:sr-only", className)}
    >
      {children}
    </p>
  );
}

export function Loading() {
  return (
    <div role="status" className="space-y-4 py-8">
      <span className="sr-only">Cargando…</span>
      {["w-1/3", "w-full", "w-4/5"].map((width) => (
        <div
          key={width}
          className={`h-5 rounded bg-muted motion-safe:animate-pulse ${width}`}
        />
      ))}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <Inbox
        size={28}
        className="mb-5 text-muted-foreground"
        aria-hidden="true"
      />
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
