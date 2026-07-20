import { PageHeader } from "@/components/shared/page-header";
import { listFornecedores } from "@/services/fornecedores.service";

import { FornecedorDialog } from "./_components/fornecedor-dialog";
import { FornecedoresTable } from "./_components/fornecedores-table";

export default async function FornecedoresPage() {
  const fornecedores = await listFornecedores();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fornecedores"
        description="Cadastro de fornecedores que participarão das cotações."
      >
        <FornecedorDialog mode="create" />
      </PageHeader>
      <FornecedoresTable data={fornecedores} />
    </div>
  );
}
