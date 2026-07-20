import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type Requisicao = Database["public"]["Tables"]["requisicoes"]["Row"];
export type RequisicaoStatus = Requisicao["status"];

/** Linha da listagem: cabeçalho + contagem de itens. */
export type RequisicaoListItem = Requisicao & {
  total_itens: number;
};

/** Item da requisição com o produto embutido (para exibir nome/variação/SKU). */
export type RequisicaoItemDetalhe = {
  id: string;
  quantidade: number;
  produto: {
    id: string;
    sku: string;
    nome: string;
    variacao: string | null;
    unidade: string;
  } | null;
};

export type RequisicaoDetalhe = Requisicao & {
  itens: RequisicaoItemDetalhe[];
};

export type CreateRequisicaoInput = {
  observacao: string | null;
  itens: Array<{ produto_id: string; quantidade: number }>;
};

export async function listRequisicoes(): Promise<RequisicaoListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("requisicoes")
    .select("*, requisicao_itens(id)")
    .order("numero", { ascending: false });

  if (error) throw new Error(error.message);

  return data.map(({ requisicao_itens, ...requisicao }) => ({
    ...requisicao,
    total_itens: requisicao_itens?.length ?? 0,
  }));
}

export async function getRequisicao(
  id: string
): Promise<RequisicaoDetalhe | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("requisicoes")
    .select(
      "*, itens:requisicao_itens(id, quantidade, produto:produtos(id, sku, nome, variacao, unidade))"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as RequisicaoDetalhe | null;
}

/**
 * Cria a requisição e seus itens de forma atômica.
 *
 * O supabase-js não abre transação entre tabelas, então a gravação acontece
 * dentro da função Postgres `create_requisicao`: se um item falhar, o
 * cabeçalho não fica órfão.
 */
export async function createRequisicao(
  input: CreateRequisicaoInput
): Promise<Requisicao> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_requisicao", {
    p_observacao: input.observacao,
    p_itens: input.itens,
  });

  if (error) throw new Error(error.message);
  return data as Requisicao;
}
