"use client";

import { useCallback } from "react";
import { loadAllPages } from "../../application/load-all-pages";
import { useCrm } from "../hooks/use-crm";
import { contactName } from "../labels";
import { RecordField } from "./record-field";

/** Contact for a new record. The API only accepts the active ones. */
export function ContactField({
  customerId,
  invalid,
}: {
  customerId: string;
  invalid: boolean;
}) {
  const crm = useCrm();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const contacts = await loadAllPages((offset) =>
        crm.listContacts(
          `customer_id=${customerId}&is_active=true&limit=100&offset=${offset}`,
          signal,
        ),
      );
      return contacts.map((contact) => ({
        id: contact.id,
        label: contactName(contact),
      }));
    },
    [crm, customerId],
  );
  return (
    <RecordField
      name="contact_id"
      label="Contacto"
      emptyLabel="Sin contacto"
      loadingLabel="Cargando contactos…"
      load={load}
      invalid={invalid}
    />
  );
}
