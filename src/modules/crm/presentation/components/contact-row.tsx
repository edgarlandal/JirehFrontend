"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Contact } from "../../domain/entities/contact";
import { useCrm } from "../hooks/use-crm";
import { contactName } from "../labels";
import { ActiveActions } from "./active-actions";
import { ContactForm } from "./contact-form";

export function ContactRow({
  contact,
  onSaved,
  onReload,
}: {
  contact: Contact;
  onSaved: (message: string) => void;
  onReload: () => void;
}) {
  const crm = useCrm();
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);

  if (editing)
    return (
      <li className="pt-5">
        <ContactForm
          customerId={contact.customer_id}
          contact={contact}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved("Cambios guardados.");
          }}
          onReload={() => {
            setEditing(false);
            onReload();
          }}
        />
      </li>
    );

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="break-words font-medium">{contactName(contact)}</h3>
          {contact.position && (
            <p className="mt-1 break-words text-sm text-muted-foreground">
              {contact.position}
            </p>
          )}
        </div>
        <StatusBadge value={contact.is_active ? "ACTIVE" : "INACTIVE"}>
          {contact.is_active ? "Activo" : "Desactivado"}
        </StatusBadge>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm empty:hidden">
        {contact.email && (
          <a
            // Keeps an unusual address from adding fields to the message.
            href={`mailto:${contact.email.replace(/[?&%#]/g, encodeURIComponent)}`}
            className="flex min-w-0 items-center gap-2 underline-offset-4 hover:underline"
          >
            <Mail size={14} aria-hidden="true" className="shrink-0" />
            <span className="min-w-0 break-all">{contact.email}</span>
          </a>
        )}
        {contact.phone && (
          <a
            href={`tel:${contact.phone.replace(/\s/g, "")}`}
            className="flex min-w-0 items-center gap-2 underline-offset-4 hover:underline"
          >
            <Phone size={14} aria-hidden="true" className="shrink-0" />
            <span className="min-w-0 break-all">{contact.phone}</span>
          </a>
        )}
      </div>
      <ActiveActions
        target={`a ${contactName(contact)}`}
        active={contact.is_active}
        focusEdit={opened}
        action="Desactivar contacto"
        onEdit={() => {
          setEditing(true);
          setOpened(true);
        }}
        onToggle={async (active) => {
          if (active) await crm.updateContact(contact, { is_active: true });
          else await crm.deactivateContact(contact.id);
          onSaved(active ? "Contacto reactivado." : "Contacto desactivado.");
        }}
        onReload={onReload}
      >
        Ya no podrás elegirlo en registros nuevos. Su historial se conserva y
        puedes reactivarlo después.
      </ActiveActions>
    </li>
  );
}
