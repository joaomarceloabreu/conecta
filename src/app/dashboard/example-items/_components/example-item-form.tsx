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
import { Textarea } from "@/components/ui/textarea";
import type { ExampleItem } from "@/services/example-items.service";

import { createExampleItemAction, updateExampleItemAction } from "../actions";
import { exampleItemSchema, type ExampleItemFormValues } from "../schema";

interface ExampleItemFormProps {
  mode: "create" | "edit";
  item?: ExampleItem;
  onSuccess: () => void;
}

export function ExampleItemForm({ mode, item, onSuccess }: ExampleItemFormProps) {
  const form = useForm<ExampleItemFormValues>({
    resolver: zodResolver(exampleItemSchema),
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      status: item?.status ?? "active",
    },
  });

  async function onSubmit(values: ExampleItemFormValues) {
    const result =
      mode === "create"
        ? await createExampleItemAction(values)
        : await updateExampleItemAction(item!.id, values);

    if (result.success) {
      toast.success(
        mode === "create" ? "Item criado com sucesso" : "Item atualizado com sucesso"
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
        <Field data-invalid={!!form.formState.errors.name}>
          <FieldLabel htmlFor="name">Nome</FieldLabel>
          <Input id="name" {...form.register("name")} />
          <FieldError errors={[form.formState.errors.name]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.description}>
          <FieldLabel htmlFor="description">Descrição</FieldLabel>
          <Textarea id="description" rows={3} {...form.register("description")} />
          <FieldError errors={[form.formState.errors.description]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.status}>
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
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
