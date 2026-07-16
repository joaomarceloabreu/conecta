import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, PackageSearch } from "lucide-react";

export const siteConfig = {
  name: "Conecta Logística",
  description: "Sistema de gestão logística",
};

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const dashboardNav: NavItem[] = [
  { title: "Visão geral", href: "/dashboard", icon: LayoutDashboard },
  {
    title: "Itens de exemplo",
    href: "/dashboard/example-items",
    icon: PackageSearch,
  },
];
