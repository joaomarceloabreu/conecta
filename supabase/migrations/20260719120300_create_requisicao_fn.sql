-- Insercao atomica de uma requisicao com seus itens.
-- O supabase-js nao abre transacao multi-tabela, entao cabecalho + itens sao
-- gravados aqui dentro: se qualquer item falhar, o cabecalho tambem e desfeito.
-- "security invoker" (padrao) mantem as policies de RLS do usuario chamador.

create or replace function public.create_requisicao(
  p_observacao text,
  p_itens jsonb
)
returns public.requisicoes
language plpgsql
as $$
declare
  v_requisicao public.requisicoes;
begin
  if p_itens is null or jsonb_array_length(p_itens) = 0 then
    raise exception 'A requisição precisa de pelo menos um item';
  end if;

  insert into public.requisicoes (observacao)
  values (nullif(btrim(coalesce(p_observacao, '')), ''))
  returning * into v_requisicao;

  insert into public.requisicao_itens (requisicao_id, produto_id, quantidade)
  select
    v_requisicao.id,
    (item ->> 'produto_id')::uuid,
    (item ->> 'quantidade')::numeric
  from jsonb_array_elements(p_itens) as item;

  return v_requisicao;
end;
$$;

grant execute on function public.create_requisicao(text, jsonb) to authenticated;
