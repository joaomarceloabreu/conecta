import { Plus } from "lucide-react";
import Link from "next/link";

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
import { listCotacoes } from "@/services/cotacoes.service";

import { STATUS_LABEL, STATUS_VARIANT } from "./schema";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

export default async function CotacoesPage() {
  const cotacoes = await listCotacoes();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Cotações"
        description="Cotações abertas a partir de requisições pendentes."
      >
        <Link
          href="/dashboard/cotacoes/nova"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <Plus className="size-4" />
          Nova cotação
        </Link>
      </PageHeader>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Requisição</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fornecedores</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cotacoes.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-sm text-muted-foreground"
                >
                  Nenhuma cotação encontrada.
                </TableCell>
              </TableRow>
            )}
            {cotacoes.map((c) => (
              <TableRow key={c.id} className="cursor-pointer">
                <TableCell>
                  <Link
                    href={`/dashboard/cotacoes/${c.id}`}
                    className="font-medium hover:underline"
                  >
                    Req. #{(c.requisicao as { numero: number } | null)?.numero ?? "—"}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[c.status]}>
                    {STATUS_LABEL[c.status] ?? c.status}
                  </Badge>
                </TableCell>
                <TableCell>{c.total_fornecedores} fornecedor(es)</TableCell>
                <TableCell>
                  {dateFormatter.format(new Date(c.created_at))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
