import type { ReactNode } from "react";
import { Brand } from "@/components/ui/brand";

const bars = [
  "h-[22%] bg-brand-cobalt",
  "h-[38%] bg-linear-to-t from-brand-cobalt to-brand-cyan",
  "h-[56%] bg-linear-to-t from-brand-cobalt to-brand-cyan",
  "h-[76%] bg-brand-cyan",
  "h-full bg-brand-orange",
];

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <section className="flex flex-col bg-brand-navy px-6 py-5 text-brand-off-white lg:px-14 lg:pt-14 lg:pb-0">
        <Brand />
        <div className="mt-16 hidden max-w-md lg:block">
          <p className="text-4xl font-semibold leading-tight tracking-tight">
            Cada cliente.
            <br />
            Todo su seguimiento.
          </p>
          <p className="mt-5 text-base leading-7 text-white/75">
            Clientes, conversaciones, citas y tickets en un mismo lugar para tu
            equipo.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="mt-14 hidden min-h-48 flex-1 items-end gap-4 lg:flex"
        >
          {bars.map((bar) => (
            <div key={bar} className={`flex-1 ${bar}`} />
          ))}
        </div>
      </section>
      <section className="flex items-start justify-center px-6 py-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-3 mb-8 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
          {children}
        </div>
      </section>
    </main>
  );
}
