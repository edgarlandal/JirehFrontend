import type { ContactInput } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact.repository";

export function buildCreateContact(contacts: ContactRepository) {
  return (data: ContactInput) => contacts.create(data);
}
