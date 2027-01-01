"use client";

import { Mail, MessageCircle, Phone, StickyNote, Users, type LucideIcon } from "lucide-react";
import type { Channel, Interaction } from "../../domain/entities/interaction";
import { channels, formatDate } from "../labels";

const channelIcons: Record<Channel, LucideIcon> = {
  CALL: Phone,
  EMAIL: Mail,
  WHATSAPP: MessageCircle,
  MEETING: Users,
  NOTE: StickyNote,
};

export function InteractionItem({ interaction }: { interaction: Interaction }) {
  const Icon = channelIcons[interaction.channel];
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
    </li>
  );
}
