"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatProduto } from "@/lib/format";
import { parseChaveNFe } from "@/lib/nfe";
import type { PedidoDetalhe } from "@/services/pedidos-compra.service";

import { parseXmlAction, registrarRecebimentoAction } from "../actions";

type Origem = "xml" | "chave" | "manual" | "sem_nota";

type XmlData = {
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  cnpjEmitente: string;
  valorTotal: number;
  quantidadeTotal: number;
  xmlPath: string;
};

export function ReceberForm({ pedido }: { pedido: PedidoDetalhe }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [origem, setOrigem] = useState<Origem>("sem_nota");
  const [xmlData, setXmlData] = useState<XmlData | null>(null);
  const [xmlError, setXmlError] = useState<string | null>(null);
  const [chaveInput, setChaveInput] = useState("");
  const [numeroInput, setNumeroInput] = useState("");
  const [serieInput, setSerieInput] = useState("");
  const [dataInput, setDataInput] = useState("");
  const [valorInput, setValorInput] = useState("");
  const [observacao, setObservacao] = useState("");
  const [pedidoOk, setPedidoOk] = useState<string | null>(null);

  // Quantidades inseridas pelo colaborador (conferência).
  const [qtds, setQtds] = useState<Record<string, string>>({});

  async function handleXmlUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setXmlError(null);
    const fd = new FormData();
    fd.append("xml", file);
    startTransition(async () => {
      const result = await parseXmlAction(fd);
      if (!result.success) {
        setXmlError(result.error);
        return;
      }
      setXmlData(result.data);
      // Avisa se o CNPJ do XML não bate com o fornecedor do pedido.
      const cnpjPedido = (pedido.fornecedor?.cnpj ?? "").replace(/\D/g, "");
      if (result.data.cnpjEmitente !== cnpjPedido) {
        setPedidoOk(
          `⚠️ CNPJ do XML (${result.data.cnpjEmitente}) não bate com o fornecedor do pedido (${cnpjPedido}).`
        );
      } else {
        setPedidoOk(null);
      }
    });
  }

  function handleChaveChange(v: string) {
    setChaveInput(v);
    const digits = v.replace(/\D/g, "");
    if (digits.length === 44) {
      const parsed = parseChaveNFe(digits);
      if (parsed) {
        setNumeroInput(parsed.numero);
        setSerieInput(parsed.serie);
      }
    }
  }

  function calcTotalConferido() {
    return Object.values(qtds).reduce(
      (acc, v) => acc + (parseFloat(v) || 0),
      0
    );
  }

  function getQtdTotal() {
    if (origem === "xml" && xmlData) return xmlData.quantidadeTotal;
    return null;
  }

  const totalXml = getQtdTotal();
  const totalConferido = calcTotalConferido();
  const diverge = totalXml != null && totalConferido !== totalXml;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const itens = pedido.itens
      .map((i) => ({
        pedido_item_id: i.id,
        quantidade_recebida: parseFloat(qtds[i.id] ?? "0") || 0,
      }))
      .filter((i) => i.quantidade_recebida > 0);

    if (itens.length === 0) {
      toast.error("Informe ao menos um item recebido.");
      return;
    }
    if (diverge) {
      toast.error(
        `Total conferido (${totalConferido}) difere do XML (${totalXml}). Corrija antes de confirmar.`
      );
      return;
    }

    startTransition(async () => {
      const result = await registrarRecebimentoAction({
        pedido_id: pedido.id,
        fornecedor_id: pedido.fornecedor?.id ?? "",
        cnpj_fornecedor: pedido.fornecedor?.cnpj ?? "",
        observacao,
        origem,
        chave: origem === "xml" ? xmlData?.chave : origem === "chave" ? chaveInput.replace(/\D/g, "") : undefined,
        numero: origem !== "sem_nota" ? (origem === "xml" ? xmlData?.numero : numeroInput) : undefined,
        serie: origem !== "sem_nota" ? (origem === "xml" ? xmlData?.serie : serieInput) : undefined,
        data_emissao: origem === "xml" ? xmlData?.dataEmissao : origem === "manual" ? dataInput : undefined,
        valor_total: origem === "xml" ? xmlData?.valorTotal : origem === "manual" && valorInput ? parseFloat(valorInput) : undefined,
        quantidade_total_xml: origem === "xml" ? xmlData?.quantidadeTotal : undefined,
        xml_path: origem === "xml" ? xmlData?.xmlPath : undefined,
        itens,
      });

      if (result.success) {
        toast.success(`Recebimento #${result.data.numero} registrado. Lotes gerados!`);
        router.push(`/dashboard/pedidos-compra/${pedido.id}`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        {/* Modo da nota fiscal */}
        <Field>
          <FieldLabel>Nota fiscal</FieldLabel>
          <div className="flex gap-2 flex-wrap">
            {(["xml", "chave", "manual", "sem_nota"] as Origem[]).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => {
                  setOrigem(o);
                  setXmlData(null);
                  setXmlError(null);
                  setPedidoOk(null);
                }}
                className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                  origem === o
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary"
                }`}
              >
                {o === "xml" ? "Upload XML" : o === "chave" ? "Digitar chave" : o === "manual" ? "Manual" : "Sem nota"}
              </button>
            ))}
          </div>
        </Field>

        {/* Upload XML */}
        {origem === "xml" && (
          <Field data-invalid={!!xmlError}>
            <FieldLabel>Arquivo XML</FieldLabel>
            <Input
              type="file"
              accept=".xml,application/xml,text/xml"
              onChange={handleXmlUpload}
              disabled={isPending}
            />
            {xmlError && (
              <p className="text-sm text-destructive">{xmlError}</p>
            )}
            {pedidoOk && (
              <p className="text-sm text-orange-600 dark:text-orange-400">{pedidoOk}</p>
            )}
            {xmlData && (
              <div className="mt-2 rounded-md bg-muted/40 p-3 text-sm">
                <p><span className="font-medium">NF:</span> {xmlData.numero}/{xmlData.serie}</p>
                <p><span className="font-medium">Emissão:</span> {xmlData.dataEmissao || "—"}</p>
                <p><span className="font-medium">Valor:</span> {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(xmlData.valorTotal)}</p>
                <p><span className="font-medium">Qtd total (XML):</span> {xmlData.quantidadeTotal}</p>
              </div>
            )}
          </Field>
        )}

        {/* Chave de 44 dígitos */}
        {origem === "chave" && (
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Chave de acesso (44 dígitos)</FieldLabel>
              <Input
                value={chaveInput}
                onChange={(e) => handleChaveChange(e.target.value)}
                maxLength={44}
                placeholder="00000000000000000000000000000000000000000000"
              />
            </Field>
            {numeroInput && (
              <p className="text-sm text-muted-foreground">
                NF {numeroInput}/{serieInput} detectada automaticamente.
              </p>
            )}
          </div>
        )}

        {/* Manual */}
        {origem === "manual" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel>Número NF</FieldLabel>
              <Input value={numeroInput} onChange={(e) => setNumeroInput(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>Série</FieldLabel>
              <Input value={serieInput} onChange={(e) => setSerieInput(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>Data emissão</FieldLabel>
              <Input type="date" value={dataInput} onChange={(e) => setDataInput(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>Valor total (R$)</FieldLabel>
              <Input type="number" step="0.01" value={valorInput} onChange={(e) => setValorInput(e.target.value)} />
            </Field>
          </div>
        )}

        {/* Conferência de itens */}
        <div>
          <h3 className="mb-2 text-sm font-semibold">Conferência de itens</h3>
          <div className="overflow-x-auto rounded-md border bg-background">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">Produto</th>
                  <th className="px-4 py-2 text-right font-medium text-muted-foreground">Pedido</th>
                  <th className="px-4 py-2 text-right font-medium text-muted-foreground">Já recebido</th>
                  <th className="px-4 py-2 text-right font-medium text-muted-foreground">Saldo</th>
                  <th className="px-4 py-2 text-left font-medium">Qtd recebida agora</th>
                </tr>
              </thead>
              <tbody>
                {pedido.itens.map((item) => {
                  const qtd = parseFloat(qtds[item.id] ?? "0") || 0;
                  const acima = item.saldo > 0 && qtd > item.saldo;
                  return (
                    <tr key={item.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">
                          {item.produto ? formatProduto(item.produto) : "—"}
                        </div>
                        <div className="text-xs text-muted-foreground">{item.produto?.sku}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {item.quantidade} {item.produto?.unidade}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {item.quantidade_recebida}
                      </td>
                      <td className={`px-4 py-3 text-right ${item.saldo === 0 ? "text-muted-foreground line-through" : ""}`}>
                        {item.saldo}
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          min="0"
                          max={item.saldo}
                          step="any"
                          className={`w-28 ${acima ? "border-destructive" : ""}`}
                          value={qtds[item.id] ?? ""}
                          disabled={item.saldo === 0}
                          onChange={(e) =>
                            setQtds((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="0"
                        />
                        {acima && (
                          <p className="text-xs text-destructive">Acima do saldo</p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t bg-muted/20">
                  <td colSpan={4} className="px-4 py-2 text-right text-sm font-medium">
                    Total conferido:
                  </td>
                  <td className={`px-4 py-2 text-sm font-semibold ${diverge ? "text-destructive" : ""}`}>
                    {totalConferido}
                    {totalXml != null && (
                      <span className="ml-1 font-normal text-muted-foreground">
                        (XML: {totalXml})
                      </span>
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          {diverge && (
            <p className="mt-2 text-sm text-destructive">
              O total conferido ({totalConferido}) difere do total no XML ({totalXml}). Corrija antes de confirmar.
            </p>
          )}
        </div>

        <Field>
          <FieldLabel>Observação</FieldLabel>
          <Textarea
            rows={2}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
        </Field>

        <div className="flex gap-2">
          <Button type="submit" disabled={isPending || diverge}>
            {isPending ? "Registrando..." : "Confirmar recebimento"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/dashboard/pedidos-compra/${pedido.id}`)}
          >
            Cancelar
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
