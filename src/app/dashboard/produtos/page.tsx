import { PageHeader } from "@/components/shared/page-header";
import { listProdutos } from "@/services/produtos.service";

import { ProdutoDialog } from "./_components/produto-dialog";
import { ProdutosTable } from "./_components/produtos-table";

export default async function ProdutosPage() {
  const produtos = await listProdutos();
  const categorias = Array.from(
    new Set(
      produtos
        .map((produto) => produto.categoria)
        .filter((categoria): categoria is string => Boolean(categoria))
    )
  ).sort((a, b) => a.localeCompare(b, "pt-BR"));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Produtos"
        description="Cadastro de produtos. O SKU é gerado automaticamente e cada variação é um produto próprio."
      >
        <ProdutoDialog mode="create" categoryOptions={categorias} />
      </PageHeader>
      <ProdutosTable data={produtos} categoryOptions={categorias} />
    </div>
  );
}
