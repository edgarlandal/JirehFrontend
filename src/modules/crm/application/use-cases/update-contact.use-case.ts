import type { Contact, ContactChanges } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact.repository";
import { saveChanges } from "../changed-fields";

export function buildUpdateContact(contacts: ContactRepository) {
  return (contact: Contact, data: ContactChanges) =>
    saveChanges<ContactChanges>(contact, data, (id, changes) => contacts.update(id, changes));
}
