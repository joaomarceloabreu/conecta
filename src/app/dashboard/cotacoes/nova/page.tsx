import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listFornecedoresAtivos } from "@/services/fornecedores.service";
import { listRequisicoes } from "@/services/requisicoes.service";

import { NovaCotacaoForm } from "./_components/nova-cotacao-form";

export default async function NovaCotacaoPage() {
  const [todasRequisicoes, fornecedores] = await Promise.all([
    listRequisicoes(),
    listFornecedoresAtivos(),
  ]);

  const requisicoesPendentes = todasRequisicoes
    .filter((r) => r.status === "pendente")
    .map((r) => ({ id: r.id, numero: r.numero, observacao: r.observacao }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Nova cotação" description="Selecione uma requisição e os fornecedores participantes.">
        <Link
          href="/dashboard/cotacoes"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>
      </PageHeader>

      {requisicoesPendentes.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nenhuma requisição pendente</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Crie uma requisição antes de abrir uma cotação.
            </p>
            <Link
              href="/dashboard/requisicoes/nova"
              className={buttonVariants({
                variant: "outline",
                size: "default",
                className: "mt-4",
              })}
            >
              Abrir requisição
            </Link>
          </CardContent>
        </Card>
      )}

      {requisicoesPendentes.length > 0 && (
        <div className="max-w-lg">
          <NovaCotacaoForm
            requisicoes={requisicoesPendentes}
            fornecedores={fornecedores}
          />
        </div>
      )}
    </div>
  );
}
