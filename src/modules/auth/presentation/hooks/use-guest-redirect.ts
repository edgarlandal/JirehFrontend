"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { safeReturnPath } from "../domain/redirect";

export function useGuestRedirect(next: string) {
  const router = useRouter();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/session", { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (response.ok) router.replace(safeReturnPath(next));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [next, router]);
}
