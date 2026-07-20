"use server";

import { revalidatePath } from "next/cache";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import {
  createRequisicao,
  type Requisicao,
} from "@/services/requisicoes.service";
import { requisicaoSchema } from "./schema";

const PATH = "/dashboard/requisicoes";

export async function createRequisicaoAction(
  values: unknown
): Promise<ActionResult<Requisicao>> {
  const parsed = requisicaoSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const requisicao = await createRequisicao({
      observacao: parsed.data.observacao || null,
      itens: parsed.data.itens,
    });
    revalidatePath(PATH);
    return actionSuccess(requisicao);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
