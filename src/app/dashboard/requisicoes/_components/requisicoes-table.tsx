"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { RequisicaoListItem } from "@/services/requisicoes.service";

import { columns } from "./columns";

export function RequisicoesTable({ data }: { data: RequisicaoListItem[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchColumn="numero"
      searchPlaceholder="Buscar por número..."
      emptyStateTitle="Nenhuma requisição aberta ainda"
    />
  );
}
