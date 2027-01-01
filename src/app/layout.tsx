import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "Jireh CRM", template: "%s | Jireh" },
  description: "Clientes, interacciones, citas y tickets de tu equipo.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body className="min-h-dvh bg-background font-sans text-foreground antialiased"><Providers>{children}</Providers></body></html>;
}
