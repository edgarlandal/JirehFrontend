"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSession } from "@/modules/auth/client";
import { formatDate } from "@/shared/lib/format-date";
import type { Appointment } from "../../domain/entities/appointment";
import { appointmentStatuses, localDay, memberName } from "../labels";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("es-MX", { timeStyle: "short" });
}

export function AgendaItem({ appointment }: { appointment: Appointment }) {
  const user = useSession();
  const { starts_at: start, ends_at: end } = appointment;
  const endsSameDay = localDay(new Date(start)) === localDay(new Date(end));
  return (
    <li className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[11rem_1fr]">
      <p className="text-sm tabular-nums text-muted-foreground">
        <time dateTime={start}>{formatTime(start)}</time> —{" "}
        <time dateTime={end}>
          {endsSameDay ? formatTime(end) : formatDate(end)}
        </time>
      </p>
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <h4 className="break-words font-medium">{appointment.title}</h4>
          <p className="mt-1 break-words text-sm">
            <span className="sr-only">Cliente: </span>
            <Link
              href={`/clientes/${appointment.customer_id}?tab=citas`}
              className="underline underline-offset-4"
            >
              {appointment.customer_name}
            </Link>
          </p>
          <p className="mt-2 break-words text-xs text-muted-foreground">
            Responsable:{" "}
            {memberName(
              appointment.assigned_to_name,
              appointment.assigned_to_id === user.id,
            )}
          </p>
        </div>
        <StatusBadge value={appointment.status}>
          {appointmentStatuses[appointment.status]}
        </StatusBadge>
      </div>
    </li>
  );
}
