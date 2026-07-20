"use server";

import { revalidatePath } from "next/cache";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import {
  createProduto,
  deleteProduto,
  updateProduto,
  type Produto,
} from "@/services/produtos.service";
import { produtoSchema } from "./schema";

const PATH = "/dashboard/produtos";

/** Campos opcionais em branco viram null, seguindo o padrão do projeto. */
function normalizar(values: {
  variacao?: string;
  codigo_barras?: string;
  categoria?: string;
}) {
  return {
    variacao: values.variacao || null,
    codigo_barras: values.codigo_barras || null,
    categoria: values.categoria || null,
  };
}

export async function createProdutoAction(
  values: unknown
): Promise<ActionResult<Produto>> {
  const parsed = produtoSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const produto = await createProduto({
      ...parsed.data,
      ...normalizar(parsed.data),
    });
    revalidatePath(PATH);
    return actionSuccess(produto);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function updateProdutoAction(
  id: string,
  values: unknown
): Promise<ActionResult<Produto>> {
  const parsed = produtoSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const produto = await updateProduto(id, {
      ...parsed.data,
      ...normalizar(parsed.data),
    });
    revalidatePath(PATH);
    return actionSuccess(produto);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function deleteProdutoAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    await deleteProduto(id);
    revalidatePath(PATH);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
