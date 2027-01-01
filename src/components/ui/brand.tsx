import { cn } from "@/lib/utils";

/** Ascending bars and wordmark. Use on navy: the orange lacks contrast on light surfaces. */
export function Brand({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-xl font-bold tracking-tight text-brand-orange",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
        <rect x="1" y="14" width="6" height="9" className="fill-brand-cobalt" />
        <rect x="9" y="8" width="6" height="15" className="fill-brand-cyan" />
        <rect
          x="17"
          y="1"
          width="6"
          height="22"
          className="fill-brand-orange"
        />
      </svg>
      Jireh
    </span>
  );
}
