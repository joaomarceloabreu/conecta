import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getCotacao } from "@/services/cotacoes.service";

import { CotacaoMatrizWrapper, StatusBadge } from "./_components/fechar-redirect";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export default async function CotacaoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cotacao = await getCotacao(id);

  if (!cotacao) notFound();

  const req = cotacao.requisicao;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Cotação — Req. #${req?.numero ?? "—"}`}
        description={`Aberta em ${dateFormatter.format(new Date(cotacao.created_at))}`}
      >
        <div className="flex items-center gap-2">
          <StatusBadge status={cotacao.status} />
          <Link
            href="/dashboard/cotacoes"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </div>
      </PageHeader>

      {req && (
        <p className="text-sm text-muted-foreground">
          <Link
            href={`/dashboard/requisicoes/${req.id}`}
            className="hover:underline"
          >
            Ver requisição #{req.numero}
          </Link>
          {req.observacao && <> — {req.observacao}</>}
        </p>
      )}

      <CotacaoMatrizWrapper cotacao={cotacao} />
    </div>
  );
}
