"use client";

import { useCallback } from "react";
import { Notice } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { useResource } from "@/hooks/use-resource";
import { loadAllPages } from "../../application/load-all-pages";
import { useCrm } from "../hooks/use-crm";
import { contactName } from "../labels";

/** Optional contact for a new record. The API only accepts the active ones. */
export function ContactField({
  customerId,
  invalid,
}: {
  customerId: string;
  invalid: boolean;
}) {
  const crm = useCrm();
  const load = useCallback(
    (signal: AbortSignal) =>
      loadAllPages((offset) =>
        crm.listContacts(
          `customer_id=${customerId}&is_active=true&limit=100&offset=${offset}`,
          signal,
        ),
      ),
    [crm, customerId],
  );
  const { data, loading, error, reload } = useResource(load);
  return (
    <div className="space-y-3">
      <Field label="Contacto (opcional)" invalid={invalid}>
        <Select name="contact_id" defaultValue="" aria-busy={loading}>
          <option value="">Sin contacto</option>
          {data?.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contactName(contact)}
            </option>
          ))}
        </Select>
      </Field>
      {loading && (
        <p role="status" className="text-xs text-muted-foreground">
          Cargando contactos…
        </p>
      )}
      {error && <Notice onRetry={reload}>{error}</Notice>}
    </div>
  );
}
