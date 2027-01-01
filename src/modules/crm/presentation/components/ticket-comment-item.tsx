"use client";

import { cn } from "@/lib/utils";
import { useSession } from "@/modules/auth/client";
import type { TicketComment } from "../../domain/entities/ticket-comment";
import { formatDate } from "../labels";

export function TicketCommentItem({ comment }: { comment: TicketComment }) {
  const user = useSession();
  return (
    <li
      className={cn(
        "w-fit max-w-[min(65ch,90%)] rounded-xl px-4 py-3",
        comment.author_user_id === user.id
          ? "ml-auto bg-accent"
          : "bg-muted",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <h3 className="text-sm font-medium">
          {comment.author_user_id === user.id
            ? `${user.firstname} ${user.lastname} (tú)`
            : "Miembro del equipo"}
        </h3>
        <time
          className="text-xs text-muted-foreground"
          dateTime={comment.created_at}
        >
          {formatDate(comment.created_at)}
        </time>
      </div>
      <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
        {comment.body}
      </p>
    </li>
  );
}
