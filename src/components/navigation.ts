import { BriefcaseBusiness, Users, type LucideIcon } from "lucide-react";

/**
 * Main sections of the menu. The `matcher` in src/middleware.ts and `safeReturnPath`
 * must cover each one; tests/unit/navigation.test.ts fails when they do not.
 */
export const sections: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/servicios", label: "Servicios", icon: BriefcaseBusiness },
];
