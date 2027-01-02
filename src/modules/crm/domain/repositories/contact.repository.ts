import type { Contact, ContactChanges, ContactInput } from "../entities/contact";
import type { Page } from "../entities/record";

export interface ContactRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Contact>>;
  create(data: ContactInput): Promise<Contact>;
  update(id: string, data: ContactChanges): Promise<Contact>;
  deactivate(id: string): Promise<Contact>;
}
