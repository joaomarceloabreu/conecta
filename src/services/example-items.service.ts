import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type ExampleItem = Database["public"]["Tables"]["example_items"]["Row"];
export type ExampleItemInsert =
  Database["public"]["Tables"]["example_items"]["Insert"];
export type ExampleItemUpdate =
  Database["public"]["Tables"]["example_items"]["Update"];

export async function listExampleItems(): Promise<ExampleItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("example_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function createExampleItem(
  input: ExampleItemInsert
): Promise<ExampleItem> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("example_items")
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateExampleItem(
  id: string,
  input: ExampleItemUpdate
): Promise<ExampleItem> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("example_items")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteExampleItem(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("example_items").delete().eq("id", id);

  if (error) throw new Error(error.message);
}
