import { XMLParser } from "fast-xml-parser";

export type NFeParseResult = {
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  cnpjEmitente: string;
  valorTotal: number;
  quantidadeTotal: number;
};

/**
 * Extrai os metadados relevantes de um XML de NF-e.
 * Não faz casamento item a item — apenas cabeçalho + soma de quantidades.
 * Lança um Error com mensagem legível em caso de XML inválido.
 */
export function parseNFeXml(xmlContent: string): NFeParseResult {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    isArray: (name) => name === "det",
  });

  let doc: Record<string, unknown>;
  try {
    doc = parser.parse(xmlContent) as Record<string, unknown>;
  } catch {
    throw new Error("Arquivo XML inválido ou corrompido.");
  }

  // Suporta nfeProc (com autorização SEFAZ) e NFeProc/NFe (direto).
  const root =
    (doc["nfeProc"] as Record<string, unknown>) ??
    (doc["NFeProc"] as Record<string, unknown>) ??
    (doc["NFe"] as Record<string, unknown>);

  if (!root) {
    throw new Error("Estrutura de NF-e não reconhecida no XML.");
  }

  const nfe =
    (root["NFe"] as Record<string, unknown>) ??
    (root as Record<string, unknown>);
  const infNFe = nfe["infNFe"] as Record<string, unknown> | undefined;

  if (!infNFe) {
    throw new Error("Elemento <infNFe> não encontrado no XML.");
  }

  // Chave: atributo Id sem o prefixo "NFe"
  const idAttr = (infNFe["@_Id"] as string | undefined) ?? "";
  const chave = idAttr.replace(/^NFe/, "");
  if (chave.length !== 44) {
    throw new Error(
      `Chave de acesso inválida no XML (${chave.length} dígitos, esperado 44).`
    );
  }

  const ide = infNFe["ide"] as Record<string, unknown>;
  const emit = infNFe["emit"] as Record<string, unknown>;
  const total = infNFe["total"] as Record<string, unknown>;
  const icmsTot = total?.["ICMSTot"] as Record<string, unknown>;

  if (!ide || !emit || !icmsTot) {
    throw new Error("XML de NF-e incompleto (ide/emit/total ausentes).");
  }

  // Soma qCom de todos os itens (det pode ser array ou objeto único).
  const dets = (infNFe["det"] as Array<Record<string, unknown>>) ?? [];
  const quantidadeTotal = dets.reduce((acc, det) => {
    const prod = det["prod"] as Record<string, unknown> | undefined;
    return acc + (Number(prod?.["qCom"]) || 0);
  }, 0);

  return {
    chave,
    numero: String(ide["nNF"] ?? ""),
    serie: String(ide["serie"] ?? ""),
    dataEmissao: String(ide["dhEmi"] ?? ide["dEmi"] ?? "").slice(0, 10),
    cnpjEmitente: String(emit["CNPJ"] ?? "").replace(/\D/g, ""),
    valorTotal: Number(icmsTot["vNF"] ?? 0),
    quantidadeTotal,
  };
}

/**
 * Analisa uma chave de acesso de 44 dígitos sem precisar de API externa.
 * Layout posicional: cUF(2) AAMM(4) CNPJ(14) mod(2) serie(3) nNF(9) tpEmis(1) cNF(8) cDV(1)
 */
export function parseChaveNFe(chave: string): {
  numero: string;
  serie: string;
} | null {
  const digits = chave.replace(/\D/g, "");
  if (digits.length !== 44) return null;
  // cUF(2) + AAMM(4) + CNPJ(14) = 20; mod(2) = 22; serie(3) = 25; nNF(9) = 34
  const serie = digits.slice(22, 25);
  const numero = digits.slice(25, 34).replace(/^0+/, "") || "0";
  return { numero, serie };
}
