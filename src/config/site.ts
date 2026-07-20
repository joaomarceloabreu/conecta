import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Package,
  PackageSearch,
  ShoppingCart,
} from "lucide-react";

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
  { title: "Produtos", href: "/dashboard/produtos", icon: Package },
  { title: "Fornecedores", href: "/dashboard/fornecedores", icon: Building2 },
  {
    title: "Requisições",
    href: "/dashboard/requisicoes",
    icon: ClipboardList,
  },
  { title: "Cotações", href: "/dashboard/cotacoes", icon: FileText },
  {
    title: "Pedidos de compra",
    href: "/dashboard/pedidos-compra",
    icon: ShoppingCart,
  },
  { title: "Estoque", href: "/dashboard/estoque", icon: Boxes },
  {
    title: "Itens de exemplo",
    href: "/dashboard/example-items",
    icon: PackageSearch,
  },
];
