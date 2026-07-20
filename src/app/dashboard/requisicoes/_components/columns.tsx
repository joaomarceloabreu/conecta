"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { RequisicaoListItem } from "@/services/requisicoes.service";

import { STATUS_LABEL } from "../schema";

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pendente: "default",
  em_cotacao: "secondary",
  cotada: "outline",
  concluida: "secondary",
  cancelada: "destructive",
};

const dataFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export const columns: ColumnDef<RequisicaoListItem>[] = [
  {
    accessorKey: "numero",
    header: "Número",
    cell: ({ row }) => (
      <Link
        href={`/dashboard/requisicoes/${row.original.id}`}
        className="font-mono text-sm font-medium hover:underline"
      >
        #{row.original.numero}
      </Link>
    ),
  },
  {
    accessorKey: "total_itens",
    header: "Itens",
    cell: ({ row }) => `${row.original.total_itens}`,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status] ?? "secondary"}>
        {STATUS_LABEL[row.original.status] ?? row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "observacao",
    header: "Observação",
    cell: ({ row }) => row.original.observacao || "—",
  },
  {
    accessorKey: "created_at",
    header: "Criada em",
    cell: ({ row }) => dataFormatter.format(new Date(row.original.created_at)),
  },
];
