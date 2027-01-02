import { request } from "@/lib/api/client";
import type { TicketComment } from "../domain/entities/ticket-comment";
import type { Page } from "@/shared/domain/page";
import type { TicketCommentRepository } from "../domain/repositories/ticket-comment.repository";

const base = "/api/crm/ticket-comments";

export const httpTicketCommentRepository: TicketCommentRepository = {
  list: (ticketId, offset, signal) =>
    request<Page<TicketComment>>(
      `${base}?ticket_id=${ticketId}&limit=20&offset=${offset}`,
      { signal },
    ),
  create: (data) =>
    request<TicketComment>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request<TicketComment>(`${base}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
