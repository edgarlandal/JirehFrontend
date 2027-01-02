"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Customer } from "../../domain/entities/customer";
import { customerStatuses, customerTypes } from "../labels";

export function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Clientes accesibles para tu cuenta
        </caption>
        <thead className="border-b bg-muted text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">
              Cliente
            </th>
            <th
              scope="col"
              className="hidden px-5 py-3 font-medium sm:table-cell"
            >
              Tipo
            </th>
            <th
              scope="col"
              className="hidden px-5 py-3 font-medium md:table-cell"
            >
              Responsable
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Estado
            </th>
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Abrir</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-accent/50">
              <td className="max-w-xs px-5 py-4">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="hidden size-9 shrink-0 items-center justify-center rounded-md bg-accent text-brand-cobalt sm:flex"
                  >
                    {customer.customer_type === "COMPANY" ? (
                      <Building2 size={18} />
                    ) : (
                      <User size={18} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/clientes/${customer.id}`}
                      className="block break-words font-medium underline-offset-4 hover:underline"
                    >
                      {customer.name}
                    </Link>
                    <p className="mt-1 break-words text-xs text-muted-foreground">
                      {customer.tax_id ??
                        "Sin identificador fiscal"}
                    </p>
                    <p className="mt-1 break-words text-xs text-muted-foreground md:hidden">
                      Responsable: {customer.assigned_to_name ?? "Sin asignar"}
                    </p>
                  </div>
                </div>
              </td>
              <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">
                {customerTypes[customer.customer_type]}
              </td>
              <td className="hidden max-w-48 break-words px-5 py-4 text-muted-foreground md:table-cell">
                {customer.assigned_to_name ?? "Sin asignar"}
              </td>
              <td className="px-5 py-4">
                <StatusBadge value={customer.status}>
                  {customerStatuses[customer.status]}
                </StatusBadge>
              </td>
              <td className="px-3 py-3">
                <Button asChild variant="ghost" size="icon">
                  <Link
                    href={`/clientes/${customer.id}`}
                    aria-label={`Abrir ${customer.name}`}
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
