import { PageHeader } from "@/components/shared/page-header";
import { listExampleItems } from "@/services/example-items.service";

import { ExampleItemDialog } from "./_components/example-item-dialog";
import { ExampleItemsTable } from "./_components/example-items-table";

export default async function ExampleItemsPage() {
  const items = await listExampleItems();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Itens de exemplo"
        description="Módulo de referência para criar novos cadastros seguindo o mesmo padrão."
      >
        <ExampleItemDialog mode="create" />
      </PageHeader>
      <ExampleItemsTable data={items} />
    </div>
  );
}
