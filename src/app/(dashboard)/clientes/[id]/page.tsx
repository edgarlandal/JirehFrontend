import { notFound } from "next/navigation";
import { CustomerDetail } from "@/modules/crm/client";

export const metadata = { title: "Ficha del cliente" };
export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <CustomerDetail key={id} id={id} />;
}
