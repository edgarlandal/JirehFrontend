import type { ContactRepository } from "../../domain/repositories/contact.repository";

export function buildDeactivateContact(contacts: ContactRepository) {
  return (id: string) => contacts.deactivate(id);
}
