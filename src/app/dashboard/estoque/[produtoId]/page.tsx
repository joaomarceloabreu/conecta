import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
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
import { getLotesByProduto } from "@/services/estoque.service";
import { createClient } from "@/lib/supabase/server";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

export default async function EstoqueProdutoPage({
  params,
}: {
  params: Promise<{ produtoId: string }>;
}) {
  const { produtoId } = await params;

  // Busca nome do produto para o título.
  const supabase = await createClient();
  const { data: produto } = await supabase
    .from("produtos")
    .select("sku, nome, variacao")
    .eq("id", produtoId)
    .maybeSingle();

  if (!produto) notFound();

  const lotes = await getLotesByProduto(produtoId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Lotes — ${formatProduto(produto)}`}
        description={`SKU: ${produto.sku}`}
      >
        <Link
          href="/dashboard/estoque"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>
      </PageHeader>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código do lote</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Nota fiscal</TableHead>
              <TableHead>Pedido</TableHead>
              <TableHead className="text-right">Recebido</TableHead>
              <TableHead className="text-right">Disponível</TableHead>
              <TableHead className="text-right">Custo unit.</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lotes.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-sm text-muted-foreground"
                >
                  Nenhum lote registrado para este produto.
                </TableCell>
              </TableRow>
            )}
            {lotes.map((l) => {
              const nf = l.nota_fiscal as { numero: string | null; serie: string | null; origem: string } | null;
              return (
                <TableRow key={l.id}>
                  <TableCell className="font-mono font-semibold">
                    {l.codigo}
                  </TableCell>
                  <TableCell>
                    {(l.fornecedor as { nome_fantasia: string | null; razao_social: string } | null)?.nome_fantasia ??
                      (l.fornecedor as { razao_social: string } | null)?.razao_social ??
                      "—"}
                  </TableCell>
                  <TableCell>
                    {nf
                      ? nf.numero
                        ? `NF ${nf.numero}/${nf.serie}`
                        : nf.origem
                      : "Sem nota"}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/dashboard/pedidos-compra/${l.pedido_id}`}
                      className="hover:underline"
                    >
                      #{(l.pedido as { numero: number } | null)?.numero ?? "—"}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right">
                    {l.quantidade_recebida}
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold ${
                      l.quantidade_disponivel === 0
                        ? "text-muted-foreground line-through"
                        : ""
                    }`}
                  >
                    {l.quantidade_disponivel}
                  </TableCell>
                  <TableCell className="text-right">
                    {brl.format(l.custo_unitario)}
                  </TableCell>
                  <TableCell>
                    {dateFormatter.format(new Date(l.created_at))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
