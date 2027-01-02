import type { Contact, ContactChanges } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact.repository";
import { changedFields } from "../changed-fields";

export function buildUpdateContact(contacts: ContactRepository) {
  return async (contact: Contact, data: ContactChanges) => {
    const changes = changedFields<ContactChanges>(contact, data);
    if (Object.keys(changes).length > 0) await contacts.update(contact.id, changes);
  };
}
