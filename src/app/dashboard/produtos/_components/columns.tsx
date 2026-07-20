"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import type { Produto } from "@/services/produtos.service";

import { UNIDADES } from "../schema";
import { ProdutoRowActions } from "./produto-row-actions";

const UNIDADE_LABEL = new Map(UNIDADES.map((u) => [u.value, u.label]));

export function createColumns(categoryOptions: string[]): ColumnDef<Produto>[] {
  return [
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => (
      <span className="font-mono text-sm">{row.original.sku}</span>
    ),
  },
  {
    accessorKey: "nome",
    header: "Nome",
  },
  {
    // Coluna própria (em vez de concatenar no nome) para permitir buscar e
    // ordenar por variação.
    accessorKey: "variacao",
    header: "Variação",
    cell: ({ row }) => row.original.variacao || "—",
  },
  {
    accessorKey: "unidade",
    header: "Unidade",
    cell: ({ row }) => UNIDADE_LABEL.get(row.original.unidade) ?? row.original.unidade,
  },
  {
    accessorKey: "categoria",
    header: "Categoria",
    cell: ({ row }) => row.original.categoria || "—",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "ativo" ? "default" : "secondary"}>
        {row.original.status === "ativo" ? "Ativo" : "Inativo"}
      </Badge>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <ProdutoRowActions item={row.original} categoryOptions={categoryOptions} />
    ),
  },
  ];
}
