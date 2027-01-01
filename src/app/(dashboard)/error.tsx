"use client";

import { Notice } from "@/components/ui/feedback";

export default function CrmError({ reset }: { reset: () => void }) {
  return (
    <Notice onRetry={reset}>
      No pudimos abrir esta página. Intenta nuevamente.
    </Notice>
  );
}
