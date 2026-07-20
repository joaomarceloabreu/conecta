import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type PedidoCompra =
  Database["public"]["Tables"]["pedidos_compra"]["Row"];
export type PedidoStatus = PedidoCompra["status"];
export type PedidoItem =
  Database["public"]["Tables"]["pedido_compra_itens"]["Row"];

export type PedidoListItem = PedidoCompra & {
  fornecedor: { razao_social: string; nome_fantasia: string | null } | null;
  total_itens: number;
  valor_total: number;
};

export type PedidoItemDetalhe = PedidoItem & {
  produto: {
    id: string;
    sku: string;
    nome: string;
    variacao: string | null;
    unidade: string;
  } | null;
  saldo: number;
};

export type RecebimentoResumo = {
  id: string;
  numero: number;
  created_at: string;
  nota_fiscal: { numero: string | null; serie: string | null; origem: string } | null;
  total_itens: number;
};

export type PedidoDetalhe = PedidoCompra & {
  fornecedor: {
    id: string;
    razao_social: string;
    nome_fantasia: string | null;
    cnpj: string;
  } | null;
  cotacao: { id: string } | null;
  itens: PedidoItemDetalhe[];
  recebimentos: RecebimentoResumo[];
};

export async function listPedidosCompra(): Promise<PedidoListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pedidos_compra")
    .select(
      "*, fornecedor:fornecedores(razao_social, nome_fantasia), pedido_compra_itens(id, quantidade, preco_unitario)"
    )
    .order("numero", { ascending: false });

  if (error) throw new Error(error.message);

  return data.map(({ pedido_compra_itens, ...p }) => ({
    ...p,
    total_itens: pedido_compra_itens?.length ?? 0,
    valor_total: (pedido_compra_itens ?? []).reduce(
      (acc, i) => acc + i.quantidade * i.preco_unitario,
      0
    ),
  }));
}

export async function getPedidoCompra(
  id: string
): Promise<PedidoDetalhe | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pedidos_compra")
    .select(
      `*,
       fornecedor:fornecedores(id, razao_social, nome_fantasia, cnpj),
       cotacao:cotacoes(id),
       itens:pedido_compra_itens(
         *, produto:produtos(id, sku, nome, variacao, unidade)
       ),
       recebimentos(
         id, numero, created_at,
         nota_fiscal:notas_fiscais(numero, serie, origem),
         recebimento_itens(id)
       )`
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const itens: PedidoItemDetalhe[] = (data.itens ?? []).map((i) => ({
    ...i,
    saldo: i.quantidade - i.quantidade_recebida,
  }));

  const recebimentos: RecebimentoResumo[] = (data.recebimentos ?? []).map(
    (r) => ({
      id: r.id,
      numero: r.numero,
      created_at: r.created_at,
      nota_fiscal: r.nota_fiscal ?? null,
      total_itens: r.recebimento_itens?.length ?? 0,
    })
  );

  return { ...data, itens, recebimentos } as PedidoDetalhe;
}
