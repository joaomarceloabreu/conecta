import { z } from "zod";

export const novaCotacaoSchema = z.object({
  requisicao_id: z.uuid("Selecione uma requisição"),
  fornecedor_ids: z
    .array(z.uuid())
    .min(1, "Selecione ao menos um fornecedor"),
  observacao: z.string().trim().max(500).optional().or(z.literal("")),
});

export type NovaCotacaoFormValues = z.infer<typeof novaCotacaoSchema>;

export const STATUS_LABEL: Record<string, string> = {
  aberta: "Aberta",
  fechada: "Fechada",
  cancelada: "Cancelada",
};

export const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  aberta: "default",
  fechada: "secondary",
  cancelada: "destructive",
};
