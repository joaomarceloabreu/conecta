import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listPedidosCompra } from "@/services/pedidos-compra.service";

import { STATUS_LABEL, STATUS_VARIANT } from "./schema";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

export default async function PedidosCompraPage() {
  const pedidos = await listPedidosCompra();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pedidos de compra"
        description="Pedidos gerados ao fechar cotações."
      />

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nº</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pedidos.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-sm text-muted-foreground"
                >
                  Nenhum pedido encontrado.
                </TableCell>
              </TableRow>
            )}
            {pedidos.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Link
                    href={`/dashboard/pedidos-compra/${p.id}`}
                    className="font-mono font-medium hover:underline"
                  >
                    #{p.numero}
                  </Link>
                </TableCell>
                <TableCell>
                  {(p.fornecedor as { nome_fantasia: string | null; razao_social: string } | null)?.nome_fantasia ??
                    (p.fornecedor as { razao_social: string } | null)?.razao_social ??
                    "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[p.status]}>
                    {STATUS_LABEL[p.status] ?? p.status}
                  </Badge>
                </TableCell>
                <TableCell>{p.total_itens}</TableCell>
                <TableCell className="text-right">
                  {brl.format(p.valor_total + p.valor_frete)}
                </TableCell>
                <TableCell>
                  {dateFormatter.format(new Date(p.created_at))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
