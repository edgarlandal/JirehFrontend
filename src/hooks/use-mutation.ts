"use client";

import { useRef, useState } from "react";

export function useMutation() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (error) {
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
  return { run, pending, error };
}
