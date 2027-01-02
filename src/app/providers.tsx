"use client";

import { AuthProvider, authUseCases } from "@/modules/auth/client";
import { CrmProvider, crmUseCases } from "@/modules/crm/client";
import { UsersProvider, usersUseCases } from "@/modules/users/client";

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider value={authUseCases}>
      <CrmProvider value={crmUseCases}>
        <UsersProvider value={usersUseCases}>{children}</UsersProvider>
      </CrmProvider>
    </AuthProvider>
  );
}
