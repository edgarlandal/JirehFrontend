"use client";

import { useRef, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SuccessMessage } from "@/components/ui/feedback";

export interface CreateFormProps {
  onSaved: () => void;
  onCancel: () => void;
  onReload: () => void;
}

/** Section with a list and a form that opens above it; keeps focus in place when it closes. */
export function CreatePanel({
  label,
  title,
  action,
  savedMessage,
  canCreate,
  onSaved,
  onReload,
  form,
  children,
}: {
  label: string;
  title: string;
  action: string;
  savedMessage: string;
  canCreate: boolean;
  onSaved: () => void;
  onReload: () => void;
  form: (props: CreateFormProps) => ReactNode;
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const [creating, setCreating] = useState(false);
  const [opened, setOpened] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <section
      ref={section}
      tabIndex={-1}
      aria-label={label}
      className="outline-none"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {!creating && canCreate && (
          <Button
            variant="outline"
            // Mounts again when the form closes, which returns focus here.
            autoFocus={opened}
            onClick={() => {
              setCreating(true);
              setOpened(true);
              setSaved(false);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            {action}
          </Button>
        )}
      </div>
      <SuccessMessage className="mb-4">{saved && savedMessage}</SuccessMessage>
      {creating &&
        form({
          onCancel: () => setCreating(false),
          onSaved: () => {
            setCreating(false);
            setSaved(true);
            onSaved();
          },
          onReload: () => {
            setCreating(false);
            // If the customer was archived the button goes away, so focus the section.
            setOpened(false);
            onReload();
            section.current?.focus();
          },
        })}
      {children}
    </section>
  );
}
