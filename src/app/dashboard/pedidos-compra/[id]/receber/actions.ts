"use server";

import { revalidatePath } from "next/cache";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import { parseNFeXml } from "@/lib/nfe";
import { createClient } from "@/lib/supabase/server";
import {
  registrarRecebimento,
  type Recebimento,
} from "@/services/recebimentos.service";

export type RecebimentoFormItem = {
  pedido_item_id: string;
  quantidade_recebida: number;
};

export type RecebimentoFormInput = {
  pedido_id: string;
  fornecedor_id: string;
  cnpj_fornecedor: string;
  observacao?: string;
  origem: "xml" | "chave" | "manual" | "sem_nota";
  // para chave/manual:
  chave?: string;
  numero?: string;
  serie?: string;
  data_emissao?: string;
  valor_total?: number;
  quantidade_total_xml?: number;
  xml_path?: string;
  itens: RecebimentoFormItem[];
};

export async function registrarRecebimentoAction(
  input: RecebimentoFormInput
): Promise<ActionResult<Recebimento>> {
  try {
    let notaFiscal: Parameters<typeof registrarRecebimento>[0]["nota_fiscal"];

    if (input.origem === "sem_nota") {
      notaFiscal = { origem: "sem_nota" };
    } else if (input.origem === "xml") {
      notaFiscal = {
        origem: "xml",
        chave: input.chave!,
        numero: input.numero!,
        serie: input.serie!,
        dataEmissao: input.data_emissao,
        valorTotal: input.valor_total,
        quantidadeTotal: input.quantidade_total_xml,
        xmlPath: input.xml_path,
      };
    } else if (input.origem === "chave") {
      notaFiscal = {
        origem: "chave",
        chave: input.chave!,
        numero: input.numero!,
        serie: input.serie!,
      };
    } else {
      notaFiscal = {
        origem: "manual",
        numero: input.numero!,
        serie: input.serie!,
        dataEmissao: input.data_emissao,
        valorTotal: input.valor_total,
      };
    }

    const recebimento = await registrarRecebimento({
      pedido_id: input.pedido_id,
      nota_fiscal: notaFiscal,
      fornecedor_id: input.fornecedor_id,
      observacao: input.observacao || null,
      itens: input.itens,
    });

    revalidatePath(`/dashboard/pedidos-compra/${input.pedido_id}`);
    revalidatePath("/dashboard/pedidos-compra");
    revalidatePath("/dashboard/estoque");
    return actionSuccess(recebimento);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function parseXmlAction(
  formData: FormData
): Promise<
  ActionResult<{
    chave: string;
    numero: string;
    serie: string;
    dataEmissao: string;
    cnpjEmitente: string;
    valorTotal: number;
    quantidadeTotal: number;
    xmlPath: string;
  }>
> {
  try {
    const file = formData.get("xml") as File | null;
    if (!file || file.size === 0) {
      return actionError("Selecione um arquivo XML.");
    }

    const content = await file.text();
    const parsed = parseNFeXml(content);

    // Faz upload para o Storage.
    const supabase = await createClient();
    const path = `${Date.now()}-${file.name}`;
    const { error: uploadErr } = await supabase.storage
      .from("notas-fiscais")
      .upload(path, new Blob([content], { type: "application/xml" }), {
        contentType: "application/xml",
        upsert: false,
      });

    if (uploadErr) {
      return actionError(`Erro ao salvar XML: ${uploadErr.message}`);
    }

    return actionSuccess({ ...parsed, xmlPath: path });
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}
