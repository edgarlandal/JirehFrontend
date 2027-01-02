"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";

export function useMutation() {
  const running = useRef(false);
  const trigger = useRef<Element | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [fields, setFields] = useState<string[]>([]);

  function focusTrigger() {
    if (trigger.current instanceof HTMLElement) trigger.current.focus();
  }

  useEffect(() => {
    if (pending) return;
    const invalid = trigger.current
      ?.closest("form")
      ?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (invalid) invalid.focus();
    // The browser drops focus when the pending state disables the focused control.
    else if (document.activeElement === document.body) focusTrigger();
  }, [pending]);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    trigger.current = document.activeElement;
    setPending(true);
    setError(null);
    setConflict(false);
    setFields([]);
    try {
      await action();
    } catch (error) {
      setConflict(error instanceof ApiError && error.status === 409);
      setFields(error instanceof ApiError ? error.fields : []);
      setError(
        error instanceof Error
          ? error.message
          : "No pudimos guardar los cambios.",
      );
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  function dismiss() {
    setError(null);
    setConflict(false);
    setFields([]);
    focusTrigger();
  }

  return { run, pending, error, conflict, fields, dismiss };
}
