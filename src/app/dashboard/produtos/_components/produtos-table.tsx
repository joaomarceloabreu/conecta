"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { Produto } from "@/services/produtos.service";

import { createColumns } from "./columns";

export function ProdutosTable({
  data,
  categoryOptions,
}: {
  data: Produto[];
  categoryOptions: string[];
}) {
  return (
    <DataTable
      columns={createColumns(categoryOptions)}
      data={data}
      searchColumn="nome"
      searchPlaceholder="Buscar por nome..."
      emptyStateTitle="Nenhum produto cadastrado ainda"
    />
  );
}
