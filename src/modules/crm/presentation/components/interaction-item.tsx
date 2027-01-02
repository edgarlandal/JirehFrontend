"use client";

import { useState } from "react";
import { Mail, MessageCircle, Phone, StickyNote, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/modules/auth/client";
import type { Channel, Interaction } from "../../domain/entities/interaction";
import { formatDate } from "@/shared/lib/format-date";
import { channels, memberName } from "../labels";
import { InteractionForm } from "./interaction-form";

const channelIcons: Record<Channel, LucideIcon> = {
  CALL: Phone,
  EMAIL: Mail,
  WHATSAPP: MessageCircle,
  MEETING: Users,
  NOTE: StickyNote,
};

export function InteractionItem({
  interaction,
  onSaved,
  onReload,
}: {
  interaction: Interaction;
  onSaved: () => void;
  onReload: () => void;
}) {
  const user = useSession();
  const Icon = channelIcons[interaction.channel];
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);

  if (editing)
    return (
      <li>
        <InteractionForm
          customerId={interaction.customer_id}
          interaction={interaction}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved();
          }}
          onReload={() => {
            setEditing(false);
            onReload();
          }}
        />
      </li>
    );

  return (
    <li className="group relative pb-7 pl-13">
      <span
        aria-hidden="true"
        className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-border group-last:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 flex size-9 items-center justify-center rounded-full bg-accent text-brand-cobalt"
      >
        <Icon size={16} />
      </span>
      <div className="mb-1 flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-sm font-medium">
          {channels[interaction.channel]}
        </h3>
        <time
          dateTime={interaction.occurred_at}
          className="text-xs text-muted-foreground"
        >
          {formatDate(interaction.occurred_at)}
        </time>
      </div>
      <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
        {interaction.summary}
      </p>
      <p className="mt-2 break-words text-xs text-muted-foreground">
        Registrada por{" "}
        {memberName(
          interaction.created_by_name,
          interaction.created_by_id === user.id,
        )}
        {interaction.contact_name && ` · Contacto: ${interaction.contact_name}`}
      </p>
      <Button
        variant="outline"
        className="mt-3"
        aria-label={`Editar ${channels[interaction.channel].toLowerCase()} del ${formatDate(interaction.occurred_at)}`}
        // Mounts again when the form closes, which returns focus here.
        autoFocus={opened}
        onClick={() => {
          setEditing(true);
          setOpened(true);
        }}
      >
        Editar
      </Button>
    </li>
  );
}
