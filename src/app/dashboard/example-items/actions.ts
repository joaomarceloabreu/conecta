"use server";

import { revalidatePath } from "next/cache";

import { actionError, actionSuccess, type ActionResult } from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import {
  createExampleItem,
  deleteExampleItem,
  updateExampleItem,
  type ExampleItem,
} from "@/services/example-items.service";
import { exampleItemSchema } from "./schema";

const PATH = "/dashboard/example-items";

export async function createExampleItemAction(
  values: unknown
): Promise<ActionResult<ExampleItem>> {
  const parsed = exampleItemSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const item = await createExampleItem({
      ...parsed.data,
      description: parsed.data.description || null,
    });
    revalidatePath(PATH);
    return actionSuccess(item);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function updateExampleItemAction(
  id: string,
  values: unknown
): Promise<ActionResult<ExampleItem>> {
  const parsed = exampleItemSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const item = await updateExampleItem(id, {
      ...parsed.data,
      description: parsed.data.description || null,
    });
    revalidatePath(PATH);
    return actionSuccess(item);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function deleteExampleItemAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    await deleteExampleItem(id);
    revalidatePath(PATH);
    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
