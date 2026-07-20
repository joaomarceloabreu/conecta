"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { CotacaoDetalhe } from "@/services/cotacoes.service";

import { CotacaoMatriz } from "./cotacao-matriz";

type Props = { cotacao: CotacaoDetalhe };

export function CotacaoMatrizWrapper({ cotacao }: Props) {
  const router = useRouter();
  const [pedidos, setPedidos] = useState<{ numero: number; id: string }[] | null>(null);

  function handleFechada(gerados: { numero: number; id: string }[]) {
    setPedidos(gerados);
    router.refresh();
  }

  if (pedidos) {
    return (
      <div className="flex flex-col gap-4 rounded-md border bg-background p-6">
        <p className="font-medium text-green-700 dark:text-green-400">
          Cotação fechada com sucesso!
        </p>
        <p className="text-sm text-muted-foreground">
          {pedidos.length} pedido(s) de compra gerado(s):
        </p>
        <div className="flex flex-col gap-2">
          {pedidos.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/pedidos-compra/${p.id}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              Pedido #{p.numero}
            </Link>
          ))}
        </div>
        <Link
          href="/dashboard/pedidos-compra"
          className={buttonVariants({
            variant: "outline",
            size: "default",
            className: "w-fit",
          })}
        >
          Ver todos os pedidos
        </Link>
      </div>
    );
  }

  return <CotacaoMatriz cotacao={cotacao} onFechada={handleFechada} />;
}

export function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    aberta: "default",
    fechada: "secondary",
    cancelada: "destructive",
  };
  const labels: Record<string, string> = {
    aberta: "Aberta",
    fechada: "Fechada",
    cancelada: "Cancelada",
  };
  return (
    <Badge variant={variants[status] ?? "outline"}>
      {labels[status] ?? status}
    </Badge>
  );
}
