import type { ContactRepository } from "../../domain/repositories/contact.repository";

export function buildListContacts(contacts: ContactRepository) {
  return (query: string, signal?: AbortSignal) => contacts.list(query, signal);
}
