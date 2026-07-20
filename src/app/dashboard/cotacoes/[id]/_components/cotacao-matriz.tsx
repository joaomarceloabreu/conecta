"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatProduto } from "@/lib/format";
import type { CotacaoDetalhe } from "@/services/cotacoes.service";

import {
  fecharCotacaoAction,
  selecionarVencedorAction,
  updateCotacaoFornecedorAction,
  updatePropostaAction,
} from "../../actions";

type Props = {
  cotacao: CotacaoDetalhe;
  onFechada?: (pedidos: { numero: number; id: string }[]) => void;
};

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function CotacaoMatriz({ cotacao, onFechada }: Props) {
  const [isPending, startTransition] = useTransition();
  const somenteLeitura = cotacao.status !== "aberta";

  async function handlePrecoBlur(
    propostaId: string,
    value: string
  ) {
    const num = value === "" ? null : parseFloat(value.replace(",", "."));
    if (num !== null && (isNaN(num) || num <= 0)) return;
    const result = await updatePropostaAction(propostaId, num);
    if (!result.success) toast.error(result.error);
  }

  async function handleFreteBlur(cfId: string, value: string) {
    const num = parseFloat(value.replace(",", ".")) || 0;
    const result = await updateCotacaoFornecedorAction(cfId, { frete: num });
    if (!result.success) toast.error(result.error);
  }

  async function handlePrazoBlur(cfId: string, value: string) {
    const num = parseInt(value) || null;
    const result = await updateCotacaoFornecedorAction(cfId, { prazo_entrega_dias: num });
    if (!result.success) toast.error(result.error);
  }

  async function handlePagtoBlur(cfId: string, value: string) {
    const result = await updateCotacaoFornecedorAction(cfId, {
      condicao_pagamento: value.trim() || null,
    });
    if (!result.success) toast.error(result.error);
  }

  function handleVencedor(
    cotacaoId: string,
    requisicaoItemId: string,
    fornecedorId: string
  ) {
    startTransition(async () => {
      const result = await selecionarVencedorAction(
        cotacaoId,
        requisicaoItemId,
        fornecedorId
      );
      if (!result.success) toast.error(result.error);
    });
  }

  function handleFechar() {
    startTransition(async () => {
      const result = await fecharCotacaoAction(cotacao.id);
      if (result.success) {
        toast.success(
          `Cotação fechada. ${result.data.length} pedido(s) gerado(s).`
        );
        onFechada?.(result.data);
      } else {
        toast.error(result.error);
      }
    });
  }

  const fornecedores = cotacao.fornecedores ?? [];

  return (
    <div className="flex flex-col gap-6">
      {/* Condições por fornecedor */}
      <div className="overflow-x-auto rounded-md border bg-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-2 text-left font-medium text-muted-foreground">
                Condições
              </th>
              {fornecedores.map((cf) => (
                <th key={cf.id} className="min-w-[180px] px-4 py-2 text-left font-medium">
                  {cf.fornecedor?.nome_fantasia ?? cf.fornecedor?.razao_social ?? "—"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="px-4 py-2 text-muted-foreground">Frete (R$)</td>
              {fornecedores.map((cf) => (
                <td key={cf.id} className="px-4 py-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={cf.frete ?? 0}
                    disabled={somenteLeitura}
                    className="w-28"
                    onBlur={(e) => handleFreteBlur(cf.id, e.target.value)}
                  />
                </td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="px-4 py-2 text-muted-foreground">Prazo (dias)</td>
              {fornecedores.map((cf) => (
                <td key={cf.id} className="px-4 py-2">
                  <Input
                    type="number"
                    min="0"
                    defaultValue={cf.prazo_entrega_dias ?? ""}
                    disabled={somenteLeitura}
                    className="w-24"
                    onBlur={(e) => handlePrazoBlur(cf.id, e.target.value)}
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2 text-muted-foreground">Pagamento</td>
              {fornecedores.map((cf) => (
                <td key={cf.id} className="px-4 py-2">
                  <Input
                    defaultValue={cf.condicao_pagamento ?? ""}
                    disabled={somenteLeitura}
                    placeholder="Ex.: 30 dias"
                    className="w-36"
                    onBlur={(e) => handlePagtoBlur(cf.id, e.target.value)}
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Matriz de preços */}
      <div className="overflow-x-auto rounded-md border bg-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="min-w-[200px] px-4 py-2 text-left font-medium text-muted-foreground">
                Produto
              </th>
              <th className="px-4 py-2 text-right font-medium text-muted-foreground">
                Qtd
              </th>
              {fornecedores.map((cf) => (
                <th
                  key={cf.id}
                  className="min-w-[160px] px-4 py-2 text-left font-medium"
                >
                  {cf.fornecedor?.nome_fantasia ?? cf.fornecedor?.razao_social ?? "—"}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    (preço unit.)
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cotacao.itens.map((item) => (
              <MatrizRow
                key={item.requisicao_item_id}
                cotacaoId={cotacao.id}
                item={item}
                fornecedores={fornecedores}
                somenteLeitura={somenteLeitura}
                isPending={isPending}
                onPrecoBlur={handlePrecoBlur}
                onVencedor={handleVencedor}
              />
            ))}
          </tbody>
        </table>
      </div>

      {!somenteLeitura && (
        <div>
          <Button onClick={handleFechar} disabled={isPending}>
            {isPending ? "Fechando..." : "Fechar cotação e gerar pedidos"}
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            Marque um fornecedor vencedor (✓) para cada item antes de fechar.
          </p>
        </div>
      )}
    </div>
  );
}

type MatrizRowProps = {
  cotacaoId: string;
  item: CotacaoDetalhe["itens"][number];
  fornecedores: CotacaoDetalhe["fornecedores"];
  somenteLeitura: boolean;
  isPending: boolean;
  onPrecoBlur: (id: string, value: string) => Promise<void>;
  onVencedor: (cotacaoId: string, itemId: string, fornecedorId: string) => void;
};

function MatrizRow({
  cotacaoId,
  item,
  fornecedores,
  somenteLeitura,
  isPending,
  onPrecoBlur,
  onVencedor,
}: MatrizRowProps) {
  const [precos, setPrecos] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of item.propostas) {
      map[p.id] = p.preco_unitario != null ? String(p.preco_unitario) : "";
    }
    return map;
  });

  return (
    <tr className="border-b last:border-b-0">
      <td className="px-4 py-3">
        <div className="font-medium">
          {item.produto ? formatProduto(item.produto) : "—"}
        </div>
        <div className="text-xs text-muted-foreground">{item.produto?.sku}</div>
      </td>
      <td className="px-4 py-3 text-right text-muted-foreground">
        {item.quantidade} {item.produto?.unidade}
      </td>
      {fornecedores.map((cf) => {
        const proposta = item.propostas.find(
          (p) => p.fornecedor_id === cf.fornecedor_id
        );
        if (!proposta) return <td key={cf.fornecedor_id} className="px-4 py-3 text-muted-foreground">—</td>;

        const total =
          proposta.preco_unitario != null
            ? proposta.preco_unitario * item.quantidade
            : null;

        return (
          <td key={proposta.id} className="px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-1">
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="w-28"
                  disabled={somenteLeitura}
                  value={precos[proposta.id] ?? ""}
                  onChange={(e) =>
                    setPrecos((prev) => ({ ...prev, [proposta.id]: e.target.value }))
                  }
                  onBlur={(e) => onPrecoBlur(proposta.id, e.target.value)}
                  placeholder="0,00"
                />
                {total != null && (
                  <span className="text-xs text-muted-foreground">
                    Total: {brl.format(total)}
                  </span>
                )}
              </div>
              {!somenteLeitura && (
                <button
                  type="button"
                  disabled={isPending}
                  title={proposta.vencedor ? "Vencedor selecionado" : "Marcar como vencedor"}
                  onClick={() =>
                    onVencedor(cotacaoId, item.requisicao_item_id, proposta.fornecedor_id)
                  }
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-sm transition-colors ${
                    proposta.vencedor
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary hover:text-primary"
                  }`}
                >
                  ✓
                </button>
              )}
              {somenteLeitura && proposta.vencedor && (
                <Badge variant="secondary" className="text-xs">✓</Badge>
              )}
            </div>
          </td>
        );
      })}
    </tr>
  );
}
