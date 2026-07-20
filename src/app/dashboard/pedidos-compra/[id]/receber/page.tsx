import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getPedidoCompra } from "@/services/pedidos-compra.service";

import { ReceberForm } from "./_components/receber-form";

export default async function ReceberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = await getPedidoCompra(id);

  if (!pedido) notFound();

  const podeReceber =
    pedido.status === "aguardando_nf" || pedido.status === "recebido_parcial";

  if (!podeReceber) {
    redirect(`/dashboard/pedidos-compra/${id}`);
  }

  const fornecedor = pedido.fornecedor;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Receber — Pedido #${pedido.numero}`}
        description={`Fornecedor: ${fornecedor?.nome_fantasia ?? fornecedor?.razao_social ?? "—"}`}
      >
        <Link
          href={`/dashboard/pedidos-compra/${id}`}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>
      </PageHeader>

      <div className="max-w-3xl">
        <ReceberForm pedido={pedido} />
      </div>
    </div>
  );
}
