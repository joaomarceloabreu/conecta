import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type EstoqueRow = Database["public"]["Views"]["vw_estoque"]["Row"];
export type Lote = Database["public"]["Tables"]["lotes"]["Row"];

export type LoteDetalhe = Lote & {
  fornecedor: { razao_social: string; nome_fantasia: string | null } | null;
  nota_fiscal: { numero: string | null; serie: string | null; origem: string } | null;
  pedido: { numero: number } | null;
  recebimento: { numero: number } | null;
};

export async function listEstoque(): Promise<EstoqueRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vw_estoque")
    .select("*")
    .order("sku");

  if (error) throw new Error(error.message);
  return data;
}

export async function getLotesByProduto(
  produtoId: string
): Promise<LoteDetalhe[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lotes")
    .select(
      `*,
       fornecedor:fornecedores(razao_social, nome_fantasia),
       nota_fiscal:notas_fiscais(numero, serie, origem),
       pedido:pedidos_compra(numero),
       recebimento:recebimentos(numero)`
    )
    .eq("produto_id", produtoId)
    .order("sequencia");

  if (error) throw new Error(error.message);
  return data as LoteDetalhe[];
}
