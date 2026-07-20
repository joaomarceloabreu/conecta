"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Fornecedor } from "@/services/fornecedores.service";

import { createFornecedorAction, updateFornecedorAction } from "../actions";
import {
  fornecedorSchema,
  formatarCnpj,
  STATUS_ITEMS,
  type FornecedorFormValues,
} from "../schema";

interface FornecedorFormProps {
  mode: "create" | "edit";
  item?: Fornecedor;
  onSuccess: () => void;
}

export function FornecedorForm({ mode, item, onSuccess }: FornecedorFormProps) {
  const form = useForm<FornecedorFormValues>({
    resolver: zodResolver(fornecedorSchema),
    defaultValues: {
      razao_social: item?.razao_social ?? "",
      nome_fantasia: item?.nome_fantasia ?? "",
      // O CNPJ é guardado só com dígitos; exibimos formatado na edição.
      cnpj: item ? formatarCnpj(item.cnpj) : "",
      email: item?.email ?? "",
      telefone: item?.telefone ?? "",
      contato: item?.contato ?? "",
      status: item?.status ?? "ativo",
    },
  });

  async function onSubmit(values: FornecedorFormValues) {
    const result =
      mode === "create"
        ? await createFornecedorAction(values)
        : await updateFornecedorAction(item!.id, values);

    if (result.success) {
      toast.success(
        mode === "create"
          ? "Fornecedor criado com sucesso"
          : "Fornecedor atualizado com sucesso"
      );
      form.reset();
      onSuccess();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.razao_social}>
          <FieldLabel htmlFor="razao_social">Razão social</FieldLabel>
          <Input id="razao_social" {...form.register("razao_social")} />
          <FieldError errors={[form.formState.errors.razao_social]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.nome_fantasia}>
          <FieldLabel htmlFor="nome_fantasia">Nome fantasia</FieldLabel>
          <Input id="nome_fantasia" {...form.register("nome_fantasia")} />
          <FieldError errors={[form.formState.errors.nome_fantasia]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.cnpj}>
          <FieldLabel htmlFor="cnpj">CNPJ</FieldLabel>
          <Input
            id="cnpj"
            placeholder="00.000.000/0000-00"
            {...form.register("cnpj")}
          />
          <FieldError errors={[form.formState.errors.cnpj]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.contato}>
          <FieldLabel htmlFor="contato">Contato</FieldLabel>
          <Input id="contato" {...form.register("contato")} />
          <FieldError errors={[form.formState.errors.contato]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.email}>
          <FieldLabel htmlFor="email">E-mail</FieldLabel>
          <Input id="email" type="email" {...form.register("email")} />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.telefone}>
          <FieldLabel htmlFor="telefone">Telefone</FieldLabel>
          <Input id="telefone" {...form.register("telefone")} />
          <FieldError errors={[form.formState.errors.telefone]} />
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
