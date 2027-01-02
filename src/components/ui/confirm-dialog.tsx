"use client";

import { useId, type ReactNode, type Ref } from "react";
import { Button } from "./button";

/** Open it with `showModal()` on its ref. The native dialog traps focus, closes with Escape and returns focus. */
export function ConfirmDialog({
  ref,
  title,
  action,
  onConfirm,
  children,
}: {
  ref: Ref<HTMLDialogElement>;
  title: string;
  action: string;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-card p-6 text-foreground backdrop:bg-brand-navy/50"
      // Runs after closing, when focus is back on the control that opened it.
      onClose={(event) => {
        const confirmed = event.currentTarget.returnValue === "confirm";
        event.currentTarget.returnValue = "";
        if (confirmed) onConfirm();
      }}
    >
      <form method="dialog">
        <h2 id={`${id}-title`} className="break-words text-lg font-semibold">
          {title}
        </h2>
        <div
          id={`${id}-description`}
          className="mt-2 text-sm leading-6 text-muted-foreground"
        >
          {children}
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="submit" variant="outline">
            Cancelar
          </Button>
          <Button type="submit" value="confirm">
            {action}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
