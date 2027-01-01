"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { safeReturnPath } from "../../domain/redirect";
import { useAuth } from "./use-auth";

export function useGuestRedirect(next: string) {
  const router = useRouter();
  const { hasActiveSession } = useAuth();
  useEffect(() => {
    const controller = new AbortController();
    void hasActiveSession(controller.signal).then((active) => {
      if (active && !controller.signal.aborted)
        router.replace(safeReturnPath(next));
    });
    return () => controller.abort();
  }, [hasActiveSession, next, router]);
}
