"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatProduto } from "@/lib/format";

import { createRequisicaoAction } from "../actions";
import { requisicaoSchema, type RequisicaoFormValues } from "../schema";

export type ProdutoOption = {
  id: string;
  sku: string;
  nome: string;
  variacao: string | null;
};

export function RequisicaoForm({ produtos }: { produtos: ProdutoOption[] }) {
  const router = useRouter();

  // O `SelectValue` do base-ui exibe o valor cru (aqui, o uuid) a menos que o
  // Select receba `items` para mapear valor -> rótulo.
  const produtoItems = produtos.map((produto) => ({
    value: produto.id,
    label: `${produto.sku} · ${formatProduto(produto)}`,
  }));

  const form = useForm<RequisicaoFormValues>({
    resolver: zodResolver(requisicaoSchema),
    defaultValues: {
      observacao: "",
      itens: [{ produto_id: "", quantidade: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "itens",
  });

  async function onSubmit(values: RequisicaoFormValues) {
    const result = await createRequisicaoAction(values);

    if (result.success) {
      toast.success(`Requisição nº ${result.data.numero} criada com sucesso`);
      router.push("/dashboard/requisicoes");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  if (produtos.length === 0) {
    return (
      <div className="rounded-md border bg-background p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Cadastre ao menos um produto ativo antes de abrir uma requisição.
        </p>
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => router.push("/dashboard/produtos")}
        >
          Ir para Produtos
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <div className="rounded-md border bg-background p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Itens da requisição</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ produto_id: "", quantidade: 1 })}
            >
              <Plus className="size-4" />
              Adicionar item
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="flex flex-col gap-3 border-b pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-start"
              >
                <Field
                  className="flex-1"
                  data-invalid={!!form.formState.errors.itens?.[index]?.produto_id}
                >
                  <FieldLabel htmlFor={`itens.${index}.produto_id`}>
                    Produto
                  </FieldLabel>
                  <Controller
                    control={form.control}
                    name={`itens.${index}.produto_id`}
                    render={({ field: selectField }) => (
                      <Select
                        items={produtoItems}
                        value={selectField.value}
                        onValueChange={selectField.onChange}
                      >
                        <SelectTrigger
                          id={`itens.${index}.produto_id`}
                          className="w-full"
                        >
                          <SelectValue placeholder="Selecione um produto" />
                        </SelectTrigger>
                        <SelectContent>
                          {/* O rótulo precisa incluir a variação: sem ela,
                              vários "Porta" ficariam indistinguíveis. */}
                          {produtoItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError
                    errors={[form.formState.errors.itens?.[index]?.produto_id]}
                  />
                </Field>

                <Field
                  className="sm:w-40"
                  data-invalid={!!form.formState.errors.itens?.[index]?.quantidade}
                >
                  <FieldLabel htmlFor={`itens.${index}.quantidade`}>
                    Quantidade
                  </FieldLabel>
                  <Input
                    id={`itens.${index}.quantidade`}
                    type="number"
                    min="0"
                    step="any"
                    {...form.register(`itens.${index}.quantidade`, {
                      valueAsNumber: true,
                    })}
                  />
                  <FieldError
                    errors={[form.formState.errors.itens?.[index]?.quantidade]}
                  />
                </Field>

                <div className="sm:pt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="size-4" />
                    <span className="sr-only">Remover item</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Erro do array em si (ex.: nenhum item). */}
          {form.formState.errors.itens?.root && (
            <p className="mt-3 text-sm text-destructive">
              {form.formState.errors.itens.root.message}
            </p>
          )}
        </div>

        <Field data-invalid={!!form.formState.errors.observacao}>
          <FieldLabel htmlFor="observacao">Observação</FieldLabel>
          <Textarea id="observacao" rows={3} {...form.register("observacao")} />
          <FieldError errors={[form.formState.errors.observacao]} />
        </Field>

        <div className="flex gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Salvando..." : "Criar requisição"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/requisicoes")}
          >
            Cancelar
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
