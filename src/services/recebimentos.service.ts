import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type Recebimento = Database["public"]["Tables"]["recebimentos"]["Row"];
export type NotaFiscal = Database["public"]["Tables"]["notas_fiscais"]["Row"];

export type CreateNotaFiscalInput =
  | { origem: "sem_nota" }
  | { origem: "manual"; numero: string; serie: string; dataEmissao?: string; valorTotal?: number }
  | { origem: "chave"; chave: string; numero: string; serie: string }
  | {
      origem: "xml";
      chave: string;
      numero: string;
      serie: string;
      dataEmissao?: string;
      valorTotal?: number;
      quantidadeTotal?: number;
      xmlPath?: string;
    };

export type RegistrarRecebimentoInput = {
  pedido_id: string;
  nota_fiscal: CreateNotaFiscalInput;
  fornecedor_id: string;
  observacao?: string | null;
  itens: Array<{ pedido_item_id: string; quantidade_recebida: number }>;
};

export type RecebimentoDetalhe = Recebimento & {
  nota_fiscal: NotaFiscal | null;
  itens: Array<{
    id: string;
    quantidade_recebida: number;
    lote: { codigo: string } | null;
    pedido_item: {
      produto: {
        id: string;
        sku: string;
        nome: string;
        variacao: string | null;
        unidade: string;
      } | null;
    } | null;
  }>;
};

export async function getRecebimento(
  id: string
): Promise<RecebimentoDetalhe | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recebimentos")
    .select(
      `*,
       nota_fiscal:notas_fiscais(*),
       itens:recebimento_itens(
         id, quantidade_recebida,
         lote:lotes(codigo),
         pedido_item:pedido_compra_itens(
           produto:produtos(id, sku, nome, variacao, unidade)
         )
       )`
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as RecebimentoDetalhe | null;
}

export async function registrarRecebimento(
  input: RegistrarRecebimentoInput
): Promise<Recebimento> {
  const supabase = await createClient();

  // 1. Cria (ou reutiliza) a nota fiscal.
  let notaFiscalId: string | null = null;

  if (input.nota_fiscal.origem !== "sem_nota") {
    const nfData: Database["public"]["Tables"]["notas_fiscais"]["Insert"] = {
      fornecedor_id: input.fornecedor_id,
      origem: input.nota_fiscal.origem,
    };

    const nf = input.nota_fiscal;
    {
      if ("chave" in nf) nfData.chave = nf.chave;
      if ("numero" in nf) nfData.numero = nf.numero;
      if ("serie" in nf) nfData.serie = nf.serie;
      if ("dataEmissao" in nf && nf.dataEmissao) nfData.data_emissao = nf.dataEmissao;
      if ("valorTotal" in nf && nf.valorTotal) nfData.valor_total = nf.valorTotal;
      if ("quantidadeTotal" in nf && nf.quantidadeTotal != null)
        nfData.quantidade_total = nf.quantidadeTotal;
      if ("xmlPath" in nf && nf.xmlPath) nfData.xml_path = nf.xmlPath;
    }

    const { data: nfRow, error: nfErr } = await supabase
      .from("notas_fiscais")
      .insert(nfData)
      .select()
      .single();

    if (nfErr) throw new Error(nfErr.message);
    notaFiscalId = nfRow.id;
  }

  // 2. Chama a função Postgres que valida saldos, gera lotes e atualiza o pedido.
  const { data, error } = await supabase.rpc("registrar_recebimento", {
    p_pedido_id: input.pedido_id,
    p_nota_fiscal_id: notaFiscalId,
    p_observacao: input.observacao ?? null,
    p_itens: input.itens,
  });

  if (error) throw new Error(error.message);
  return data as Recebimento;
}
