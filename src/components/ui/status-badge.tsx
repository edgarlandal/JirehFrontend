import { cn } from "@/lib/utils";

export function StatusBadge({
  children,
  value,
}: {
  children: React.ReactNode;
  value: string;
}) {
  const positive = ["ACTIVE", "COMPLETED", "RESOLVED", "CONFIRMED"].includes(
    value,
  );
  const urgent = ["URGENT", "HIGH"].includes(value);
  const waiting = [
    "PROSPECT",
    "WAITING_CUSTOMER",
    "SCHEDULED",
    "IN_PROGRESS",
  ].includes(value);
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-md px-2 py-1 text-xs font-medium",
        positive
          ? "bg-emerald-50 text-emerald-800"
          : urgent
            ? "bg-red-50 text-red-800"
            : waiting
              ? "bg-amber-50 text-amber-900"
              : "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}
