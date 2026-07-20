"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { Fornecedor } from "@/services/fornecedores.service";

import { columns } from "./columns";

export function FornecedoresTable({ data }: { data: Fornecedor[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchColumn="razao_social"
      searchPlaceholder="Buscar por razão social..."
      emptyStateTitle="Nenhum fornecedor cadastrado ainda"
    />
  );
}
