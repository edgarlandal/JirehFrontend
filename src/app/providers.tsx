"use client";

import { AuthProvider, authUseCases } from "@/modules/auth/client";

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AuthProvider value={authUseCases}>{children}</AuthProvider>;
}
