"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import type { Fornecedor } from "@/services/fornecedores.service";

import { formatarCnpj } from "../schema";
import { FornecedorRowActions } from "./fornecedor-row-actions";

export const columns: ColumnDef<Fornecedor>[] = [
  {
    accessorKey: "razao_social",
    header: "Razão social",
  },
  {
    accessorKey: "nome_fantasia",
    header: "Nome fantasia",
    cell: ({ row }) => row.original.nome_fantasia || "—",
  },
  {
    accessorKey: "cnpj",
    header: "CNPJ",
    cell: ({ row }) => (
      <span className="font-mono text-sm">{formatarCnpj(row.original.cnpj)}</span>
    ),
  },
  {
    accessorKey: "contato",
    header: "Contato",
    cell: ({ row }) => row.original.contato || "—",
  },
  {
    accessorKey: "telefone",
    header: "Telefone",
    cell: ({ row }) => row.original.telefone || "—",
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
    cell: ({ row }) => <FornecedorRowActions item={row.original} />,
  },
];
