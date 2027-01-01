"use client";

import { AuthProvider, authUseCases } from "@/modules/auth/client";
import { CrmProvider, crmUseCases } from "@/modules/crm/client";

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider value={authUseCases}>
      <CrmProvider value={crmUseCases}>{children}</CrmProvider>
    </AuthProvider>
  );
}
