"use client";

import { PageHeader } from "@/components/ui/page-header";
import { roles } from "../labels";
import { DeleteAccountForm } from "./delete-account-form";
import { ProfileForm } from "./profile-form";
import { useSession } from "./session-provider";

export function Profile() {
  const user = useSession();
  return (
    <>
      <PageHeader
        title="Mi perfil"
        description="Tu nombre aparece en los registros que creas y en los que tienes asignados."
      />
      <div className="max-w-2xl space-y-6">
        <section
          aria-label="Datos de la cuenta"
          className="rounded-xl border bg-card p-5 sm:p-6"
        >
          <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-4 border-b pb-6 text-sm">
            <div className="min-w-0">
              <dt className="mb-1 text-xs text-muted-foreground">
                Correo electrónico
              </dt>
              <dd className="break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="mb-1 text-xs text-muted-foreground">Rol</dt>
              <dd>{roles[user.role]}</dd>
            </div>
          </dl>
          <ProfileForm />
        </section>
        {/* The API does not let an administrator delete their own account. */}
        {user.role === "user" && <DeleteAccountForm />}
      </div>
    </>
  );
}
