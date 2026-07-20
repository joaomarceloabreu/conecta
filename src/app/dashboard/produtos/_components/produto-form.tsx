"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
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
import type { Produto } from "@/services/produtos.service";

import { createProdutoAction, updateProdutoAction } from "../actions";
import {
  produtoSchema,
  STATUS_ITEMS,
  UNIDADE_ITEMS,
  UNIDADES,
  type ProdutoFormValues,
} from "../schema";

interface ProdutoFormProps {
  mode: "create" | "edit";
  item?: Produto;
  categoryOptions: string[];
  onSuccess: () => void;
}

const CATEGORIA_NENHUMA = "__sem_categoria__";
const CATEGORIA_NOVA = "__nova_categoria__";

export function ProdutoForm({
  mode,
  item,
  categoryOptions,
  onSuccess,
}: ProdutoFormProps) {
  const initialCategory = item?.categoria ?? "";
  const [isNewCategory, setIsNewCategory] = useState(
    Boolean(initialCategory && !categoryOptions.includes(initialCategory))
  );
  const categoryItems = useMemo(
    () => ({
      [CATEGORIA_NENHUMA]: "Sem categoria",
      ...Object.fromEntries(
        categoryOptions.map((categoria) => [categoria, categoria])
      ),
      [CATEGORIA_NOVA]: "Cadastrar nova categoria",
    }),
    [categoryOptions]
  );

  const form = useForm<ProdutoFormValues>({
    resolver: zodResolver(produtoSchema),
    defaultValues: {
      nome: item?.nome ?? "",
      variacao: item?.variacao ?? "",
      codigo_barras: item?.codigo_barras ?? "",
      unidade: item?.unidade ?? "un",
      categoria: initialCategory,
      status: item?.status ?? "ativo",
    },
  });

  async function onSubmit(values: ProdutoFormValues) {
    const result =
      mode === "create"
        ? await createProdutoAction(values)
        : await updateProdutoAction(item!.id, values);

    if (result.success) {
      toast.success(
        mode === "create"
          ? "Produto criado com sucesso"
          : "Produto atualizado com sucesso"
      );
      form.reset();
      setIsNewCategory(false);
      onSuccess();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {/* O SKU é gerado pelo banco e nunca muda: só exibimos na edição. */}
        {mode === "edit" && item && (
          <Field>
            <FieldLabel htmlFor="sku">SKU</FieldLabel>
            <Input id="sku" value={item.sku} readOnly className="bg-muted" />
            <FieldDescription>
              Gerado automaticamente e não editável.
            </FieldDescription>
          </Field>
        )}

        <Field data-invalid={!!form.formState.errors.nome}>
          <FieldLabel htmlFor="nome">Nome</FieldLabel>
          <Input id="nome" {...form.register("nome")} />
          <FieldError errors={[form.formState.errors.nome]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.variacao}>
          <FieldLabel htmlFor="variacao">Variação</FieldLabel>
          <Input id="variacao" placeholder="Ex.: Azul" {...form.register("variacao")} />
          <FieldDescription>
            Produtos de mesmo nome com variações diferentes são itens distintos
            (Porta — Azul e Porta — Marrom).
          </FieldDescription>
          <FieldError errors={[form.formState.errors.variacao]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.unidade}>
          <FieldLabel htmlFor="unidade">Unidade</FieldLabel>
          <Controller
            control={form.control}
            name="unidade"
            render={({ field }) => (
              <Select
                items={UNIDADE_ITEMS}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger id="unidade" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIDADES.map((unidade) => (
                    <SelectItem key={unidade.value} value={unidade.value}>
                      {unidade.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[form.formState.errors.unidade]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.categoria}>
          <FieldLabel htmlFor="categoria">Categoria</FieldLabel>
          <Controller
            control={form.control}
            name="categoria"
            render={({ field }) => (
              <Select
                items={categoryItems}
                value={
                  isNewCategory
                    ? CATEGORIA_NOVA
                    : field.value || CATEGORIA_NENHUMA
                }
                onValueChange={(value) => {
                  if (value === CATEGORIA_NOVA) {
                    setIsNewCategory(true);
                    field.onChange("");
                    return;
                  }

                  setIsNewCategory(false);
                  field.onChange(value === CATEGORIA_NENHUMA ? "" : value);
                }}
              >
                <SelectTrigger id="categoria" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CATEGORIA_NENHUMA}>
                    Sem categoria
                  </SelectItem>
                  {categoryOptions.map((categoria) => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria}
                    </SelectItem>
                  ))}
                  <SelectItem value={CATEGORIA_NOVA}>
                    Cadastrar nova categoria
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {isNewCategory && (
            <Input
              className="mt-2"
              placeholder="Nome da nova categoria"
              {...form.register("categoria")}
            />
          )}
          <FieldError errors={[form.formState.errors.categoria]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.codigo_barras}>
          <FieldLabel htmlFor="codigo_barras">Código de barras</FieldLabel>
          <Input id="codigo_barras" {...form.register("codigo_barras")} />
          <FieldError errors={[form.formState.errors.codigo_barras]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.status}>
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select
                items={STATUS_ITEMS}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ativo">Ativo</SelectItem>
                  <SelectItem value="inativo">Inativo</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[form.formState.errors.status]} />
        </Field>

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting ? "Salvando..." : "Salvar"}
        </Button>
      </FieldGroup>
    </form>
  );
}
