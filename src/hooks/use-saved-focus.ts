"use client";

import { useCallback, useEffect, useRef } from "react";

/** A saved record may no longer match the filters, and its row takes the focus with it. */
export function useSavedFocus(data: unknown) {
  const results = useRef<HTMLDivElement>(null);
  const justSaved = useRef(false);

  useEffect(() => {
    if (justSaved.current && document.activeElement === document.body)
      results.current?.focus();
    justSaved.current = false;
  }, [data]);

  const markSaved = useCallback(() => {
    justSaved.current = true;
  }, []);
  return { results, markSaved };
}
