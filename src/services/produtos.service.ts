import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type Produto = Database["public"]["Tables"]["produtos"]["Row"];
export type ProdutoInsert = Database["public"]["Tables"]["produtos"]["Insert"];
export type ProdutoUpdate = Database["public"]["Tables"]["produtos"]["Update"];

/**
 * Traduz a violação da constraint `unique (nome, variacao)` para uma mensagem
 * legível. Sem isso, o usuário receberia o texto cru do Postgres
 * ("duplicate key value violates unique constraint ...").
 */
function mensagemDeErro(
  error: { code?: string; message: string },
  input: { nome?: string | null; variacao?: string | null }
): string {
  if (
    error.code === "23505" &&
    error.message.includes("produtos_nome_variacao_key")
  ) {
    const variacao = input.variacao?.trim();
    return variacao
      ? `Já existe um produto "${input.nome}" com a variação "${variacao}".`
      : `Já existe um produto "${input.nome}" sem variação.`;
  }

  return error.message;
}

export async function listProdutos(): Promise<Produto[]> {
  const supabase = await createClient();
  // Ordenado por nome/variação para manter as variações do mesmo produto
  // agrupadas ("Porta — Azul" logo acima de "Porta — Marrom").
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("nome", { ascending: true })
    .order("variacao", { ascending: true, nullsFirst: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function listProdutosAtivos(): Promise<Produto[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("status", "ativo")
    .order("nome", { ascending: true })
    .order("variacao", { ascending: true, nullsFirst: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function createProduto(input: ProdutoInsert): Promise<Produto> {
  const supabase = await createClient();
  // `sku` não é enviado: o banco gera no formato I00001 via sequence.
  const { data, error } = await supabase
    .from("produtos")
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(mensagemDeErro(error, input));
  return data;
}

export async function updateProduto(
  id: string,
  input: ProdutoUpdate
): Promise<Produto> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produtos")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(mensagemDeErro(error, input));
  return data;
}

export async function deleteProduto(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("produtos").delete().eq("id", id);

  if (error) throw new Error(error.message);
}
