import { notFound } from "next/navigation";
import { TicketDetail } from "@/features/crm/ticket-detail";

export const metadata = { title: "Ticket" };
export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string; ticketId: string }>;
}) {
  const { id, ticketId } = await params;
  if (![id, ticketId].every((value) => /^[0-9a-f-]{36}$/i.test(value)))
    notFound();
  return <TicketDetail key={ticketId} customerId={id} ticketId={ticketId} />;
}
