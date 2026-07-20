"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { createCotacaoAction } from "../../actions";
import { novaCotacaoSchema, type NovaCotacaoFormValues } from "../../schema";

type RequisicaoOption = { id: string; numero: number; observacao: string | null };
type FornecedorOption = {
  id: string;
  razao_social: string;
  nome_fantasia: string | null;
};

export function NovaCotacaoForm({
  requisicoes,
  fornecedores,
}: {
  requisicoes: RequisicaoOption[];
  fornecedores: FornecedorOption[];
}) {
  const router = useRouter();
  const requisicaoItems = Object.fromEntries(
    requisicoes.map((r) => [r.id, `Req. #${r.numero}${r.observacao ? ` — ${r.observacao}` : ""}`])
  );

  const form = useForm<NovaCotacaoFormValues>({
    resolver: zodResolver(novaCotacaoSchema),
    defaultValues: { requisicao_id: "", fornecedor_ids: [], observacao: "" },
  });

  async function onSubmit(values: NovaCotacaoFormValues) {
    const result = await createCotacaoAction(values);
    if (result.success) {
      toast.success("Cotação aberta");
      router.push(`/dashboard/cotacoes/${result.data.id}`);
    } else {
      toast.error(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.requisicao_id}>
          <FieldLabel>Requisição</FieldLabel>
          <Controller
            control={form.control}
            name="requisicao_id"
            render={({ field }) => (
              <Select
                items={requisicaoItems}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione uma requisição pendente" />
                </SelectTrigger>
                <SelectContent>
                  {requisicoes.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      Req. #{r.numero}
                      {r.observacao ? ` — ${r.observacao}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[form.formState.errors.requisicao_id]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.fornecedor_ids}>
          <FieldLabel>Fornecedores participantes</FieldLabel>
          <div className="flex flex-col gap-2 rounded-md border bg-background p-3">
            {fornecedores.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhum fornecedor ativo cadastrado.
              </p>
            )}
            {fornecedores.map((f) => (
              <Controller
                key={f.id}
                control={form.control}
                name="fornecedor_ids"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value.includes(f.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          field.onChange([...field.value, f.id]);
                        } else {
                          field.onChange(field.value.filter((v) => v !== f.id));
                        }
                      }}
                    />
                    {f.nome_fantasia ?? f.razao_social}
                    {f.nome_fantasia && (
                      <span className="text-muted-foreground">
                        ({f.razao_social})
                      </span>
                    )}
                  </label>
                )}
              />
            ))}
          </div>
          <FieldError errors={[form.formState.errors.fornecedor_ids]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.observacao}>
          <FieldLabel>Observação</FieldLabel>
          <Textarea rows={2} {...form.register("observacao")} />
          <FieldError errors={[form.formState.errors.observacao]} />
        </Field>

        <div className="flex gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Abrindo..." : "Abrir cotação"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/cotacoes")}
          >
            Cancelar
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
