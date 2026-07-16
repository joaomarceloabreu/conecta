import { Truck } from "lucide-react";

import { NavList } from "@/components/layout/nav-list";
import { siteConfig } from "@/config/site";

export function AppSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <Truck className="size-5 text-primary" />
        <span className="font-semibold">{siteConfig.name}</span>
      </div>
      <NavList />
    </aside>
  );
}
