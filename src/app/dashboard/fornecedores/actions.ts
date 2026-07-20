"use server";

import { revalidatePath } from "next/cache";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import {
  createFornecedor,
  deleteFornecedor,
  updateFornecedor,
  type Fornecedor,
} from "@/services/fornecedores.service";
import { fornecedorSchema, normalizarCnpj } from "./schema";

const PATH = "/dashboard/fornecedores";

function normalizar(values: {
  cnpj: string;
  nome_fantasia?: string;
  email?: string;
  telefone?: string;
  contato?: string;
}) {
  return {
    // Guardado só com dígitos para a unicidade não depender da máscara.
    cnpj: normalizarCnpj(values.cnpj),
    nome_fantasia: values.nome_fantasia || null,
    email: values.email || null,
    telefone: values.telefone || null,
    contato: values.contato || null,
  };
}

export async function createFornecedorAction(
  values: unknown
): Promise<ActionResult<Fornecedor>> {
  const parsed = fornecedorSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const fornecedor = await createFornecedor({
      ...parsed.data,
      ...normalizar(parsed.data),
    });
    revalidatePath(PATH);
    return actionSuccess(fornecedor);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function updateFornecedorAction(
  id: string,
  values: unknown
): Promise<ActionResult<Fornecedor>> {
  const parsed = fornecedorSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const fornecedor = await updateFornecedor(id, {
      ...parsed.data,
      ...normalizar(parsed.data),
    });
    revalidatePath(PATH);
    return actionSuccess(fornecedor);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function deleteFornecedorAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    await deleteFornecedor(id);
    revalidatePath(PATH);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
