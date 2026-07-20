import { z } from "zod";

export const fornecedorSchema = z.object({
  razao_social: z
    .string()
    .trim()
    .min(2, "Informe pelo menos 2 caracteres")
    .max(160),
  nome_fantasia: z.string().trim().max(160).optional().or(z.literal("")),
  // Aceita com ou sem máscara; a validação dos 14 dígitos é feita no refine.
  cnpj: z
    .string()
    .trim()
    .min(1, "Informe o CNPJ")
    .refine(
      (value) => value.replace(/\D/g, "").length === 14,
      "O CNPJ precisa ter 14 dígitos"
    ),
  email: z.email("Informe um e-mail válido").optional().or(z.literal("")),
  telefone: z.string().trim().max(20).optional().or(z.literal("")),
  contato: z.string().trim().max(120).optional().or(z.literal("")),
  status: z.enum(["ativo", "inativo"]),
});

export type FornecedorFormValues = z.infer<typeof fornecedorSchema>;

// O `SelectValue` do base-ui mostra o valor cru a menos que o Select receba
// `items` mapeando valor -> rótulo (senão apareceria "ativo" em vez de "Ativo").
export const STATUS_ITEMS: Record<string, string> = {
  ativo: "Ativo",
  inativo: "Inativo",
};

/** Guarda o CNPJ só com dígitos, para não duplicar por causa da máscara. */
export function normalizarCnpj(cnpj: string): string {
  return cnpj.replace(/\D/g, "");
}

/** Exibe o CNPJ formatado: 00.000.000/0000-00 */
export function formatarCnpj(cnpj: string): string {
  const digitos = normalizarCnpj(cnpj);
  if (digitos.length !== 14) return cnpj;
  return digitos.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}
