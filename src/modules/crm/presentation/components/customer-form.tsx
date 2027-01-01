import type { FormHTMLAttributes } from "react";

type CustomerFormProps = {
  action: NonNullable<FormHTMLAttributes<HTMLFormElement>["action"]>;
};

export function CustomerForm({ action }: CustomerFormProps) {
  return <form action={action} className="grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
    <label className="text-sm">Nombre<input className="mt-1 w-full rounded border px-3 py-2" name="name" required maxLength={255} /></label>
    <label className="text-sm">Tipo<select className="mt-1 w-full rounded border px-3 py-2" name="customerType"><option value="PERSON">Persona</option><option value="COMPANY">Empresa</option></select></label>
    <label className="text-sm">RFC / Identificación<input className="mt-1 w-full rounded border px-3 py-2" name="taxId" /></label>
    <label className="text-sm">Notas<input className="mt-1 w-full rounded border px-3 py-2" name="notes" /></label>
    <button className="self-end rounded bg-slate-900 px-4 py-2 text-white" type="submit">Crear cliente</button>
  </form>;
}
