"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "@/modules/auth/client";
import { wasEdited, type TicketComment } from "../../domain/entities/ticket-comment";
import { formatDate } from "@/shared/lib/format-date";
import { memberName } from "../labels";
import { TicketCommentForm } from "./ticket-comment-form";

export function TicketCommentItem({
  comment,
  onSaved,
  onReload,
}: {
  comment: TicketComment;
  onSaved: () => void;
  onReload: () => void;
}) {
  const user = useSession();
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);
  const isOwn = comment.author_user_id === user.id;
  const author = memberName(comment.author_name, isOwn);

  if (editing)
    return (
      <li>
        <TicketCommentForm
          ticketId={comment.ticket_id}
          comment={comment}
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
    <li
      className={cn(
        "w-fit max-w-[min(65ch,90%)] rounded-xl px-4 py-3",
        isOwn ? "ml-auto bg-accent" : "bg-muted",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <h3 className="text-sm font-medium">{author}</h3>
        <time
          className="text-xs text-muted-foreground"
          dateTime={comment.created_at}
        >
          {formatDate(comment.created_at)}
        </time>
        {wasEdited(comment) && (
          <span className="text-xs text-muted-foreground">Editado</span>
        )}
        {!comment.is_internal && (
          <span className="text-xs font-medium">Se puede compartir</span>
        )}
      </div>
      <p className="max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
        {comment.body}
      </p>
      {(isOwn || user.role === "admin") && (
        <Button
          variant="outline"
          className="mt-3"
          aria-label={`Editar comentario de ${author} del ${formatDate(comment.created_at)}`}
          // Mounts again when the form closes, which returns focus here.
          autoFocus={opened}
          onClick={() => {
            setEditing(true);
            setOpened(true);
          }}
        >
          Editar
        </Button>
      )}
    </li>
  );
}
