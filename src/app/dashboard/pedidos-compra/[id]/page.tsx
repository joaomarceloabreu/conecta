import { ArrowLeft, PackagePlus } from "lucide-react";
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
import { getPedidoCompra } from "@/services/pedidos-compra.service";

import { ORIGEM_LABEL, STATUS_LABEL, STATUS_VARIANT } from "../schema";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export default async function PedidoCompraDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = await getPedidoCompra(id);

  if (!pedido) notFound();

  const fornecedor = pedido.fornecedor;
  const podeReceber =
    pedido.status === "aguardando_nf" || pedido.status === "recebido_parcial";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Pedido #${pedido.numero}`}
        description={`Criado em ${dateFormatter.format(new Date(pedido.created_at))}`}
      >
        <div className="flex items-center gap-2">
          <Badge variant={STATUS_VARIANT[pedido.status]}>
            {STATUS_LABEL[pedido.status] ?? pedido.status}
          </Badge>
          {podeReceber && (
            <Link
              href={`/dashboard/pedidos-compra/${id}/receber`}
              className={buttonVariants({ variant: "default", size: "default" })}
            >
              <PackagePlus className="size-4" />
              Registrar recebimento
            </Link>
          )}
          <Link
            href="/dashboard/pedidos-compra"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </div>
      </PageHeader>

      {/* Informações do pedido */}
      <div className="grid gap-4 rounded-md border bg-background p-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Fornecedor</span>
          <span className="text-sm font-medium">
            {fornecedor?.nome_fantasia ?? fornecedor?.razao_social ?? "—"}
          </span>
          {fornecedor?.nome_fantasia && (
            <span className="text-xs text-muted-foreground">
              {fornecedor.razao_social}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Frete</span>
          <span className="text-sm">{brl.format(pedido.valor_frete)}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Condição de pagamento</span>
          <span className="text-sm">{pedido.condicao_pagamento ?? "—"}</span>
        </div>
      </div>

      {/* Itens */}
      <div>
        <h2 className="mb-2 text-sm font-semibold">Itens do pedido</h2>
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead className="text-right">Pedido</TableHead>
                <TableHead className="text-right">Recebido</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead className="text-right">Preço unit.</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedido.itens.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-sm">
                    {item.produto?.sku ?? "—"}
                  </TableCell>
                  <TableCell>
                    {item.produto ? formatProduto(item.produto) : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    {item.quantidade} {item.produto?.unidade}
                  </TableCell>
                  <TableCell className="text-right">
                    {item.quantidade_recebida} {item.produto?.unidade}
                  </TableCell>
                  <TableCell
                    className={`text-right ${item.saldo > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"}`}
                  >
                    {item.saldo} {item.produto?.unidade}
                  </TableCell>
                  <TableCell className="text-right">
                    {brl.format(item.preco_unitario)}
                  </TableCell>
                  <TableCell className="text-right">
                    {brl.format(item.quantidade * item.preco_unitario)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Histórico de recebimentos */}
      {pedido.recebimentos.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Recebimentos</h2>
          <div className="rounded-md border bg-background">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº</TableHead>
                  <TableHead>Nota fiscal</TableHead>
                  <TableHead>Itens</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pedido.recebimentos.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono">#{r.numero}</TableCell>
                    <TableCell>
                      {r.nota_fiscal
                        ? `${ORIGEM_LABEL[r.nota_fiscal.origem] ?? r.nota_fiscal.origem}${r.nota_fiscal.numero ? ` · NF ${r.nota_fiscal.numero}/${r.nota_fiscal.serie}` : ""}`
                        : "Sem nota"}
                    </TableCell>
                    <TableCell>{r.total_itens} item(ns)</TableCell>
                    <TableCell>
                      {dateFormatter.format(new Date(r.created_at))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
