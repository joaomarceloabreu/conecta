import { z } from "zod";

// `sku` não entra no schema: é gerado pelo banco (I00001) e nunca editado.
export const produtoSchema = z.object({
  nome: z.string().trim().min(2, "Informe pelo menos 2 caracteres").max(120),
  variacao: z.string().trim().max(60).optional().or(z.literal("")),
  codigo_barras: z.string().trim().max(14).optional().or(z.literal("")),
  unidade: z.enum(["un", "kg", "cx", "l", "pct"]),
  categoria: z.string().trim().max(60).optional().or(z.literal("")),
  status: z.enum(["ativo", "inativo"]),
});

export type ProdutoFormValues = z.infer<typeof produtoSchema>;

export const UNIDADES = [
  { value: "un", label: "Unidade" },
  { value: "kg", label: "Quilo" },
  { value: "cx", label: "Caixa" },
  { value: "l", label: "Litro" },
  { value: "pct", label: "Pacote" },
] as const;

// O `SelectValue` do base-ui mostra o valor cru a menos que o Select receba
// `items` mapeando valor -> rótulo (senão apareceria "un" em vez de "Unidade").
export const UNIDADE_ITEMS: Record<string, string> = Object.fromEntries(
  UNIDADES.map((unidade) => [unidade.value, unidade.label])
);

export const STATUS_ITEMS: Record<string, string> = {
  ativo: "Ativo",
  inativo: "Inativo",
};
