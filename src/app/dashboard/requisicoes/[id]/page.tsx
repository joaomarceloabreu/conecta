import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatProduto } from "@/lib/format";
import { getRequisicao } from "@/services/requisicoes.service";

import { STATUS_LABEL } from "../schema";

const dataFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export default async function RequisicaoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const requisicao = await getRequisicao(id);

  if (!requisicao) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Requisição #${requisicao.numero}`}
        description={`Aberta em ${dataFormatter.format(new Date(requisicao.created_at))}`}
      >
        <div className="flex items-center gap-2">
          {requisicao.status === "pendente" && (
            <Link
              href={`/dashboard/cotacoes/nova?requisicao=${requisicao.id}`}
              className={buttonVariants({ variant: "default", size: "default" })}
            >
              <FileText className="size-4" />
              Iniciar cotação
            </Link>
          )}
          <Link
            href="/dashboard/requisicoes"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </div>
      </PageHeader>

      <div className="flex flex-col gap-4 rounded-md border bg-background p-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Status</span>
            <Badge className="w-fit">
              {STATUS_LABEL[requisicao.status] ?? requisicao.status}
            </Badge>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Observação</span>
            <span className="text-sm">{requisicao.observacao || "—"}</span>
          </div>
        </div>
      </div>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Quantidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requisicao.itens.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-mono text-sm">
                  {item.produto?.sku ?? "—"}
                </TableCell>
                <TableCell>
                  {item.produto ? formatProduto(item.produto) : "Produto removido"}
                </TableCell>
                <TableCell>
                  {item.quantidade}
                  {item.produto ? ` ${item.produto.unidade}` : ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
