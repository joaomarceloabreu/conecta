"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { dashboardNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    dashboardNav.forEach((item) => router.prefetch(item.href));
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setPendingHref(null), 0);
    return () => window.clearTimeout(timeoutId);
  }, [pathname]);

  return (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {dashboardNav.map((item) => {
        // "/dashboard" só casa exato (senão ficaria ativo em todas as rotas);
        // os demais também casam nas sub-rotas, para que "Requisições"
        // continue destacado em /requisicoes/nova e /requisicoes/[id].
        const isActive =
          pendingHref === item.href ||
          (item.href === "/dashboard"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              setPendingHref(item.href);
              onNavigate?.();
            }}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
              isActive && "bg-accent text-accent-foreground"
            )}
          >
            <item.icon className="size-4" />
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
