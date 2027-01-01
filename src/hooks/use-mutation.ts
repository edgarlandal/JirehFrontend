"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";

export function useMutation() {
  const running = useRef(false);
  const trigger = useRef<Element | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);

  function focusTrigger() {
    if (trigger.current instanceof HTMLElement) trigger.current.focus();
  }

  // The browser drops focus when the pending state disables the focused control.
  useEffect(() => {
    if (!pending && document.activeElement === document.body) focusTrigger();
  }, [pending]);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    trigger.current = document.activeElement;
    setPending(true);
    setError(null);
    setConflict(false);
    try {
      await action();
    } catch (error) {
      setConflict(error instanceof ApiError && error.status === 409);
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
    focusTrigger();
  }

  return { run, pending, error, conflict, dismiss };
}
