"use client";

import { useCallback } from "react";
import { loadAllPages } from "../../application/load-all-pages";
import { useCrm } from "../hooks/use-crm";
import { contactName } from "../labels";
import { RecordField } from "./record-field";

function useContactOptions(customerId: string, filter: string) {
  const crm = useCrm();
  return useCallback(
    async (signal: AbortSignal) => {
      const contacts = await loadAllPages((offset) =>
        crm.listContacts(
          `customer_id=${customerId}${filter}&limit=100&offset=${offset}`,
          signal,
        ),
      );
      return contacts.map((contact) => ({
        id: contact.id,
        label: contactName(contact),
      }));
    },
    [crm, customerId, filter],
  );
}

/** Contact of a record. The API only accepts active ones, but keeps the one already linked. */
export function ContactField({
  customerId,
  invalid,
  value,
  valueName,
}: {
  customerId: string;
  invalid: boolean;
  value?: string | null;
  valueName?: string | null;
}) {
  const load = useContactOptions(customerId, "&is_active=true");
  return (
    <RecordField
      name="contact_id"
      label="Contacto (opcional)"
      emptyLabel="Sin contacto"
      loadingLabel="Cargando contactos…"
      load={load}
      invalid={invalid}
      value={value}
      valueName={valueName}
    />
  );
}

/** Includes inactive contacts, because there may be history with them. */
export function ContactFilter({
  customerId,
  value,
}: {
  customerId: string;
  value?: string;
}) {
  const load = useContactOptions(customerId, "");
  return (
    <RecordField
      name="contact_id"
      label="Contacto"
      emptyLabel="Todos"
      loadingLabel="Cargando contactos…"
      load={load}
      value={value}
    />
  );
}
