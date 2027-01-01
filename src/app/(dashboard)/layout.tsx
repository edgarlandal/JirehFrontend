import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { SessionProvider } from "@/modules/auth/client";
import { AppShell } from "@/components/app-shell";

export default async function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await cookies()).has(REFRESH_COOKIE)) redirect("/login");
  return (
    <SessionProvider>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
