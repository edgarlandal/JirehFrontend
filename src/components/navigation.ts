import { BriefcaseBusiness, CalendarDays, TicketCheck, UserCog, Users, type LucideIcon } from "lucide-react";

/**
 * Main sections of the menu. The `matcher` in src/middleware.ts and `safeReturnPath`
 * must cover each one; tests/unit/navigation.test.ts fails when they do not.
 */
export const sections: {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}[] = [
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/tickets", label: "Tickets", icon: TicketCheck },
  { href: "/servicios", label: "Servicios", icon: BriefcaseBusiness },
  { href: "/usuarios", label: "Usuarios", icon: UserCog, adminOnly: true },
];
