import { z } from "zod";

export const requisicaoItemSchema = z.object({
  produto_id: z.uuid("Selecione um produto"),
  // `z.number()` puro (e não `z.coerce.number()`): o coerce faz o tipo de
  // entrada do schema virar `unknown`, o que quebra a tipagem do resolver do
  // react-hook-form. A conversão do input é feita com `valueAsNumber` no
  // register — campo vazio vira NaN e cai na mensagem abaixo.
  quantidade: z
    .number({ error: "Informe a quantidade" })
    .positive("A quantidade deve ser maior que zero"),
});

export const requisicaoSchema = z.object({
  observacao: z.string().trim().max(500).optional().or(z.literal("")),
  itens: z
    .array(requisicaoItemSchema)
    .min(1, "Adicione pelo menos um item à requisição"),
});

export type RequisicaoFormValues = z.infer<typeof requisicaoSchema>;

export const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  em_cotacao: "Em cotação",
  cotada: "Cotada",
  concluida: "Concluída",
  cancelada: "Cancelada",
};
