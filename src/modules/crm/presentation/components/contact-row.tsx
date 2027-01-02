"use client";

import { useRef, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SaveError } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { useMutation } from "@/hooks/use-mutation";
import type { Contact } from "../../domain/entities/contact";
import { useCrm } from "../hooks/use-crm";
import { contactName } from "../labels";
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
  const { run, pending, ...failure } = useMutation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);
  const name = contactName(contact);

  function setActive(active: boolean) {
    void run(async () => {
      if (active) await crm.updateContact(contact, { is_active: true });
      else await crm.deactivateContact(contact.id);
      onSaved(active ? "Contacto reactivado." : "Contacto desactivado.");
    });
  }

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
          <h3 className="break-words font-medium">{name}</h3>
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
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          aria-label={`Editar a ${name}`}
          // Mounts again when the form closes, which returns focus here.
          autoFocus={opened}
          disabled={pending}
          onClick={() => {
            setEditing(true);
            setOpened(true);
          }}
        >
          Editar
        </Button>
        {/* One button for both actions, so it keeps focus when the status changes. */}
        <Button
          variant="outline"
          aria-label={`${contact.is_active ? "Desactivar" : "Reactivar"} a ${name}`}
          disabled={pending}
          onClick={() =>
            contact.is_active ? dialog.current?.showModal() : setActive(true)
          }
        >
          {pending
            ? "Guardando…"
            : contact.is_active
              ? "Desactivar"
              : "Reactivar"}
        </Button>
      </div>
      <div className="mt-3 empty:hidden">
        <SaveError {...failure} onReload={onReload} />
      </div>
      <ConfirmDialog
        ref={dialog}
        title={`¿Desactivar a ${name}?`}
        action="Desactivar contacto"
        onConfirm={() => setActive(false)}
      >
        Ya no podrás elegirlo en registros nuevos. Su historial se conserva y
        puedes reactivarlo después.
      </ConfirmDialog>
    </li>
  );
}
