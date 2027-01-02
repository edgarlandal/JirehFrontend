"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Service } from "../../domain/entities/service";
import { useCrm } from "../hooks/use-crm";
import { ActiveActions } from "./active-actions";
import { ServiceForm } from "./service-form";

export function ServiceRow({
  service,
  canManage,
  onSaved,
  onReload,
}: {
  service: Service;
  canManage: boolean;
  onSaved: (message: string) => void;
  onReload: () => void;
}) {
  const crm = useCrm();
  const [editing, setEditing] = useState(false);
  const [opened, setOpened] = useState(false);

  if (editing)
    return (
      <li className="pt-5">
        <ServiceForm
          service={service}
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
          <h3 className="break-words font-medium">{service.name}</h3>
          <p className="mt-1 break-words text-sm text-muted-foreground">
            {service.category ?? "Sin categoría"}
          </p>
        </div>
        <StatusBadge value={service.is_active ? "ACTIVE" : "INACTIVE"}>
          {service.is_active ? "Activo" : "Desactivado"}
        </StatusBadge>
      </div>
      {service.description && (
        <p className="mt-3 max-w-prose whitespace-pre-wrap break-words text-sm leading-6">
          {service.description}
        </p>
      )}
      {canManage && (
        <ActiveActions
          target={service.name}
          active={service.is_active}
          focusEdit={opened}
          action="Desactivar servicio"
          onEdit={() => {
            setEditing(true);
            setOpened(true);
          }}
          onToggle={async (active) => {
            if (active) await crm.updateService(service, { is_active: true });
            else await crm.deactivateService(service.id);
            onSaved(active ? "Servicio reactivado." : "Servicio desactivado.");
          }}
          onReload={onReload}
        >
          Ya no podrá elegirse en tickets nuevos. Los tickets que lo usan lo
          conservan y puedes reactivarlo después.
        </ActiveActions>
      )}
    </li>
  );
}
