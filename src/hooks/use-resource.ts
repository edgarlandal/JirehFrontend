"use client";

import { useCallback, useEffect, useState } from "react";

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{
    data: T | null;
    error: string | null;
    loading: boolean;
  }>({ data: null, error: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    async function fetchData() {
      setState({ data: null, error: null, loading: true });
      try {
        const data = await load(controller.signal);
        if (!controller.signal.aborted)
          setState({ data, error: null, loading: false });
      } catch (error) {
        if (!controller.signal.aborted)
          setState({
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "No pudimos cargar los datos.",
            loading: false,
          });
      }
    }
    void fetchData();
    return () => controller.abort();
  }, [load, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { ...state, reload };
}
