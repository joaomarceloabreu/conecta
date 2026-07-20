import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatProduto } from "@/lib/format";
import { listEstoque } from "@/services/estoque.service";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default async function EstoquePage() {
  const estoque = await listEstoque();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Estoque"
        description="Saldo disponível por produto, consolidado a partir dos lotes recebidos."
      />

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead className="text-right">Disponível</TableHead>
              <TableHead className="text-right">Custo médio</TableHead>
              <TableHead className="text-right">Lotes ativos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {estoque.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-sm text-muted-foreground"
                >
                  Nenhum produto em estoque. Realize um recebimento para alimentar o estoque.
                </TableCell>
              </TableRow>
            )}
            {estoque.map((row) => (
              <TableRow key={row.produto_id}>
                <TableCell className="font-mono text-sm">{row.sku}</TableCell>
                <TableCell>
                  <Link
                    href={`/dashboard/estoque/${row.produto_id}`}
                    className="font-medium hover:underline"
                  >
                    {formatProduto({
                      nome: row.nome ?? "",
                      variacao: row.variacao ?? null,
                    })}
                  </Link>
                </TableCell>
                <TableCell>{row.unidade}</TableCell>
                <TableCell
                  className={`text-right font-semibold ${
                    (row.quantidade_disponivel ?? 0) === 0
                      ? "text-muted-foreground"
                      : ""
                  }`}
                >
                  {row.quantidade_disponivel ?? 0}
                </TableCell>
                <TableCell className="text-right">
                  {row.custo_medio != null ? brl.format(row.custo_medio) : "—"}
                </TableCell>
                <TableCell className="text-right">
                  {row.lotes_ativos ?? 0}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
