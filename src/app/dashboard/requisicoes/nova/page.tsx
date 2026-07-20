import { PageHeader } from "@/components/shared/page-header";
import { listProdutosAtivos } from "@/services/produtos.service";

import { RequisicaoForm } from "../_components/requisicao-form";

export default async function NovaRequisicaoPage() {
  const produtos = await listProdutosAtivos();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Nova requisição"
        description="Informe os produtos e as quantidades necessárias."
      />
      <RequisicaoForm
        produtos={produtos.map((produto) => ({
          id: produto.id,
          sku: produto.sku,
          nome: produto.nome,
          variacao: produto.variacao,
        }))}
      />
    </div>
  );
}
