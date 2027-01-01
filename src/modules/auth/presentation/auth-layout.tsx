import type { ReactNode } from "react";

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
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="brand-gradient-top hidden flex-col justify-between bg-primary p-14 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3 text-xl font-semibold">
          <span className="flex size-10 items-center justify-center rounded-lg border border-white/30">
            J
          </span>
          <span className="brand-wordmark">Jireh</span>
        </div>
        <div className="max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Cada cliente.
            <br />
            Todo su seguimiento.
          </h2>
          <p className="mt-6 text-base leading-7 text-white/70">
            Clientes, conversaciones, citas y tickets en un mismo lugar para tu
            equipo.
          </p>
          <div className="mt-10 space-y-4 border-t border-white/20 pt-6 text-sm text-white/80">
            <p>Una ficha para cada cliente.</p>
            <p>Responsables claros en cada cita.</p>
            <p>El contexto de cada ticket, siempre a mano.</p>
          </div>
        </div>
        <p className="text-xs text-white/60">Tu espacio de trabajo</p>
      </section>
      <section className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm">
          <p className="mb-10 inline-flex rounded-lg bg-primary px-3 py-2 text-xl font-semibold lg:hidden">
            <span className="brand-wordmark">Jireh</span>
          </p>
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
