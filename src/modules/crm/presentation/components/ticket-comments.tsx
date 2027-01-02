"use client";

import { useCallback, useState } from "react";
import {
  EmptyState,
  Loading,
  Notice,
  SuccessMessage,
} from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { useResource } from "@/hooks/use-resource";
import { useCrm } from "../hooks/use-crm";
import { TicketCommentForm } from "./ticket-comment-form";
import { TicketCommentItem } from "./ticket-comment-item";

export function TicketComments({ ticketId }: { ticketId: string }) {
  const crm = useCrm();
  const [offset, setOffset] = useState(0);
  const [message, setMessage] = useState("");
  const load = useCallback(
    (signal: AbortSignal) => crm.listTicketComments(ticketId, offset, signal),
    [crm, ticketId, offset],
  );
  const { data, error, loading, reload } = useResource(load);
  return (
    <section
      tabIndex={-1}
      aria-label="Comentarios del equipo"
      className="outline-none rounded-xl border bg-card p-5 sm:p-6"
    >
      <h2 className="mb-5 text-lg font-semibold">Comentarios del equipo</h2>
      <TicketCommentForm
        ticketId={ticketId}
        onSaved={() => {
          setMessage("");
          setOffset(0);
          reload();
        }}
      />
      <SuccessMessage className="mb-4">{message}</SuccessMessage>
      {loading ? (
        <Loading />
      ) : error ? (
        <Notice onRetry={reload}>{error}</Notice>
      ) : (
        data && (
          <>
            {!data.items.length ? (
              <EmptyState
                title="Inicia la conversación"
                description="Los avances y acuerdos de este ticket aparecerán aquí."
              />
            ) : (
              <ol className="space-y-4 border-t py-6">
                {data.items.map((comment) => (
                  <TicketCommentItem
                    key={comment.id}
                    comment={comment}
                    onReload={reload}
                    onSaved={() => {
                      setMessage("Comentario actualizado.");
                      reload();
                    }}
                  />
                ))}
              </ol>
            )}
            <Pagination
              total={data.total}
              offset={offset}
              onChange={(next) => {
                setMessage("");
                setOffset(next);
              }}
            />
          </>
        )
      )}
    </section>
  );
}
