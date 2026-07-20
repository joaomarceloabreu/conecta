export const STATUS_LABEL: Record<string, string> = {
  aguardando_nf: "Aguardando NF",
  recebido_parcial: "Recebido parcialmente",
  recebido: "Recebido",
  cancelado: "Cancelado",
};

export const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  aguardando_nf: "default",
  recebido_parcial: "outline",
  recebido: "secondary",
  cancelado: "destructive",
};

export const ORIGEM_LABEL: Record<string, string> = {
  xml: "XML",
  chave: "Chave",
  manual: "Manual",
  sem_nota: "Sem nota",
};
