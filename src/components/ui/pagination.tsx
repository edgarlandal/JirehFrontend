import { Button } from "./button";

export function Pagination({
  total,
  offset,
  limit = 20,
  onChange,
}: {
  total: number;
  offset: number;
  limit?: number;
  onChange: (offset: number) => void;
}) {
  if (!total) return null;
  function change(event: React.MouseEvent<HTMLElement>, next: number) {
    // These buttons unmount while the page loads; move to the list they belong to.
    event.currentTarget.closest<HTMLElement>("[tabindex='-1']")?.focus();
    onChange(next);
  }
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-4 text-sm"
    >
      <p className="tabular-nums text-muted-foreground">
        {Math.min(offset + 1, total)}–{Math.min(offset + limit, total)} de{" "}
        {total}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={offset === 0}
          onClick={(event) => change(event, Math.max(0, offset - limit))}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          disabled={offset + limit >= total}
          onClick={(event) => change(event, offset + limit)}
        >
          Siguiente
        </Button>
      </div>
    </nav>
  );
}
