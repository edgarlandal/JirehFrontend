import type { CustomerDto } from "../../application/dto/customer.dto";
import { formatDate } from "@/shared/lib/format-date";

export function CustomerTable({ customers }: { customers: CustomerDto[] }) {
  return <div className="overflow-hidden rounded-xl border bg-white">
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-100"><tr><th className="p-4">Nombre</th><th className="p-4">Tipo</th><th className="p-4">Estado</th><th className="p-4">Creado</th></tr></thead>
      <tbody>{customers.map((customer) => <tr key={customer.id} className="border-t"><td className="p-4 font-medium">{customer.name}</td><td className="p-4">{customer.customerType === "COMPANY" ? "Empresa" : "Persona"}</td><td className="p-4">{customer.status}</td><td className="p-4">{formatDate(customer.createdAt)}</td></tr>)}</tbody>
    </table>
    {customers.length === 0 && <p className="p-8 text-center text-slate-500">Aún no hay clientes.</p>}
  </div>;
}
