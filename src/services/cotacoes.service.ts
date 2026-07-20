import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type Cotacao = Database["public"]["Tables"]["cotacoes"]["Row"];
export type CotacaoStatus = Cotacao["status"];
export type CotacaoFornecedor =
  Database["public"]["Tables"]["cotacao_fornecedores"]["Row"];
export type CotacaoProposta =
  Database["public"]["Tables"]["cotacao_propostas"]["Row"];

export type CotacaoListItem = Cotacao & {
  requisicao: { numero: number } | null;
  total_fornecedores: number;
};

export type PropostaComFornecedor = CotacaoProposta & {
  fornecedor: { id: string; razao_social: string; nome_fantasia: string | null };
};

export type ItemComPropostas = {
  requisicao_item_id: string;
  produto: {
    id: string;
    sku: string;
    nome: string;
    variacao: string | null;
    unidade: string;
  } | null;
  quantidade: number;
  propostas: PropostaComFornecedor[];
};

export type CotacaoDetalhe = Cotacao & {
  requisicao: { id: string; numero: number; observacao: string | null } | null;
  fornecedores: (CotacaoFornecedor & {
    fornecedor: { id: string; razao_social: string; nome_fantasia: string | null };
  })[];
  itens: ItemComPropostas[];
};

export async function listCotacoes(): Promise<CotacaoListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cotacoes")
    .select(
      "*, requisicao:requisicoes(numero), cotacao_fornecedores(id)"
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data.map(({ cotacao_fornecedores, ...c }) => ({
    ...c,
    total_fornecedores: cotacao_fornecedores?.length ?? 0,
  }));
}

export async function getCotacao(id: string): Promise<CotacaoDetalhe | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cotacoes")
    .select(
      `*,
       requisicao:requisicoes(id, numero, observacao),
       fornecedores:cotacao_fornecedores(
         *, fornecedor:fornecedores(id, razao_social, nome_fantasia)
       ),
       cotacao_propostas(
         *, fornecedor:fornecedores(id, razao_social, nome_fantasia),
         requisicao_item:requisicao_itens(
           id, quantidade,
           produto:produtos(id, sku, nome, variacao, unidade)
         )
       )`
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  // Reorganiza as propostas agrupadas por item.
  type RawProposta = CotacaoProposta & {
    fornecedor: { id: string; razao_social: string; nome_fantasia: string | null };
    requisicao_item: {
      id: string;
      quantidade: number;
      produto: { id: string; sku: string; nome: string; variacao: string | null; unidade: string } | null;
    } | null;
  };

  const propostas = (data.cotacao_propostas ?? []) as RawProposta[];
  const itensMap = new Map<string, ItemComPropostas>();

  for (const p of propostas) {
    const ri = p.requisicao_item;
    if (!ri) continue;
    if (!itensMap.has(ri.id)) {
      itensMap.set(ri.id, {
        requisicao_item_id: ri.id,
        produto: ri.produto,
        quantidade: ri.quantidade,
        propostas: [],
      });
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { requisicao_item: _ri, ...rest } = p;
    itensMap.get(ri.id)!.propostas.push(rest as PropostaComFornecedor);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { cotacao_propostas: _cp, ...cotacaoBase } = data as typeof data & { cotacao_propostas: unknown };

  return {
    ...cotacaoBase,
    itens: Array.from(itensMap.values()),
  } as CotacaoDetalhe;
}

export async function createCotacao(input: {
  requisicao_id: string;
  fornecedor_ids: string[];
  observacao?: string | null;
}): Promise<Cotacao> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_cotacao", {
    p_requisicao_id: input.requisicao_id,
    p_fornecedor_ids: input.fornecedor_ids,
    p_observacao: input.observacao ?? null,
  });

  if (error) throw new Error(error.message);
  return data as Cotacao;
}

export async function updateProposta(
  id: string,
  preco_unitario: number | null
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cotacao_propostas")
    .update({ preco_unitario })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function updateCotacaoFornecedor(
  id: string,
  values: {
    frete?: number;
    prazo_entrega_dias?: number | null;
    condicao_pagamento?: string | null;
  }
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cotacao_fornecedores")
    .update(values)
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function selecionarVencedor(
  cotacaoId: string,
  requisicaoItemId: string,
  fornecedorId: string
): Promise<void> {
  const supabase = await createClient();

  // Desmarca todos os vencedores do item, depois marca o escolhido.
  const { error: e1 } = await supabase
    .from("cotacao_propostas")
    .update({ vencedor: false })
    .eq("cotacao_id", cotacaoId)
    .eq("requisicao_item_id", requisicaoItemId);
  if (e1) throw new Error(e1.message);

  const { error: e2 } = await supabase
    .from("cotacao_propostas")
    .update({ vencedor: true })
    .eq("cotacao_id", cotacaoId)
    .eq("requisicao_item_id", requisicaoItemId)
    .eq("fornecedor_id", fornecedorId);
  if (e2) throw new Error(e2.message);
}

export async function fecharCotacao(
  id: string
): Promise<{ numero: number; id: string }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fechar_cotacao", {
    p_cotacao_id: id,
  });

  if (error) throw new Error(error.message);
  return data as { numero: number; id: string }[];
}
