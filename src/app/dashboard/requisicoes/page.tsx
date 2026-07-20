import { Plus } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { listRequisicoes } from "@/services/requisicoes.service";

import { RequisicoesTable } from "./_components/requisicoes-table";

export default async function RequisicoesPage() {
  const requisicoes = await listRequisicoes();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Requisições"
        description="Requisições de compra. Toda requisição nasce como pendente e segue para a cotação."
      >
        <Link
          href="/dashboard/requisicoes/nova"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <Plus className="size-4" />
          Nova requisição
        </Link>
      </PageHeader>
      <RequisicoesTable data={requisicoes} />
    </div>
  );
}
