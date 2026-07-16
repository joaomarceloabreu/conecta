"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { ExampleItem } from "@/services/example-items.service";

import { columns } from "./columns";

export function ExampleItemsTable({ data }: { data: ExampleItem[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchColumn="name"
      searchPlaceholder="Buscar por nome..."
      emptyStateTitle="Nenhum item cadastrado ainda"
    />
  );
}
