import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type Fornecedor = Database["public"]["Tables"]["fornecedores"]["Row"];
export type FornecedorInsert =
  Database["public"]["Tables"]["fornecedores"]["Insert"];
export type FornecedorUpdate =
  Database["public"]["Tables"]["fornecedores"]["Update"];

/** Traduz a violação do `unique (cnpj)` para uma mensagem legível. */
function mensagemDeErro(
  error: { code?: string; message: string },
  input: { cnpj?: string | null }
): string {
  if (error.code === "23505" && error.message.includes("cnpj")) {
    return `Já existe um fornecedor cadastrado com o CNPJ ${input.cnpj}.`;
  }

  return error.message;
}

export async function listFornecedores(): Promise<Fornecedor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fornecedores")
    .select("*")
    .order("razao_social", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function listFornecedoresAtivos(): Promise<Fornecedor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fornecedores")
    .select("*")
    .eq("status", "ativo")
    .order("razao_social", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function createFornecedor(
  input: FornecedorInsert
): Promise<Fornecedor> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fornecedores")
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(mensagemDeErro(error, input));
  return data;
}

export async function updateFornecedor(
  id: string,
  input: FornecedorUpdate
): Promise<Fornecedor> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fornecedores")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(mensagemDeErro(error, input));
  return data;
}

export async function deleteFornecedor(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("fornecedores").delete().eq("id", id);

  if (error) throw new Error(error.message);
}
