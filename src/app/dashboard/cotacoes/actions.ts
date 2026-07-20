"use server";

import { revalidatePath } from "next/cache";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import {
  createCotacao,
  fecharCotacao,
  selecionarVencedor,
  updateCotacaoFornecedor,
  updateProposta,
  type Cotacao,
} from "@/services/cotacoes.service";

import { novaCotacaoSchema } from "./schema";

const PATH = "/dashboard/cotacoes";

export async function createCotacaoAction(
  values: unknown
): Promise<ActionResult<Cotacao>> {
  const parsed = novaCotacaoSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const cotacao = await createCotacao({
      requisicao_id: parsed.data.requisicao_id,
      fornecedor_ids: parsed.data.fornecedor_ids,
      observacao: parsed.data.observacao || null,
    });
    revalidatePath(PATH);
    revalidatePath("/dashboard/requisicoes");
    return actionSuccess(cotacao);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function updatePropostaAction(
  id: string,
  preco_unitario: number | null
): Promise<ActionResult<null>> {
  try {
    await updateProposta(id, preco_unitario);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function updateCotacaoFornecedorAction(
  id: string,
  values: {
    frete?: number;
    prazo_entrega_dias?: number | null;
    condicao_pagamento?: string | null;
  }
): Promise<ActionResult<null>> {
  try {
    await updateCotacaoFornecedor(id, values);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function selecionarVencedorAction(
  cotacaoId: string,
  requisicaoItemId: string,
  fornecedorId: string
): Promise<ActionResult<null>> {
  try {
    await selecionarVencedor(cotacaoId, requisicaoItemId, fornecedorId);
    revalidatePath(`${PATH}/${cotacaoId}`);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function fecharCotacaoAction(
  id: string
): Promise<ActionResult<{ numero: number; id: string }[]>> {
  try {
    const pedidos = await fecharCotacao(id);
    revalidatePath(PATH);
    revalidatePath(`${PATH}/${id}`);
    revalidatePath("/dashboard/pedidos-compra");
    revalidatePath("/dashboard/requisicoes");
    return actionSuccess(pedidos);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
