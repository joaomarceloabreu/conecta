-- Funções Postgres para as operações atômicas do fluxo logístico.
-- Todas em security definer = off (padrão): a função herda as permissões do
-- chamador e respeita o RLS das tabelas.

-- ============================================================
-- 1. create_cotacao
--    Abre uma cotação a partir de uma requisição pendente.
--    Cria o cabeçalho, os participantes e a matriz de propostas
--    (produto cartesiano itens × fornecedores).
-- ============================================================
create or replace function public.create_cotacao(
  p_requisicao_id  uuid,
  p_fornecedor_ids uuid[],
  p_observacao     text default null
)
returns public.cotacoes
language plpgsql
as $$
declare
  v_cotacao  public.cotacoes;
  v_req_status text;
begin
  -- Valida que a requisição existe e está pendente.
  select status into v_req_status
    from public.requisicoes where id = p_requisicao_id;

  if not found then
    raise exception 'Requisição não encontrada';
  end if;
  if v_req_status <> 'pendente' then
    raise exception 'Apenas requisições pendentes podem ser cotadas (status atual: %)', v_req_status;
  end if;
  if array_length(p_fornecedor_ids, 1) is null or array_length(p_fornecedor_ids, 1) = 0 then
    raise exception 'Selecione ao menos um fornecedor';
  end if;

  -- Cria a cotação.
  insert into public.cotacoes (requisicao_id, observacao)
  values (p_requisicao_id, nullif(btrim(coalesce(p_observacao, '')), ''))
  returning * into v_cotacao;

  -- Insere os participantes.
  insert into public.cotacao_fornecedores (cotacao_id, fornecedor_id)
  select v_cotacao.id, unnest(p_fornecedor_ids);

  -- Cria a matriz de propostas (células em branco = preço null).
  insert into public.cotacao_propostas (cotacao_id, requisicao_item_id, fornecedor_id)
  select v_cotacao.id, ri.id, f
  from public.requisicao_itens ri
  cross join unnest(p_fornecedor_ids) as f
  where ri.requisicao_id = p_requisicao_id;

  -- Move a requisição para em_cotacao.
  update public.requisicoes
     set status = 'em_cotacao'
   where id = p_requisicao_id;

  return v_cotacao;
end;
$$;

grant execute on function public.create_cotacao(uuid, uuid[], text) to authenticated;

-- ============================================================
-- 2. fechar_cotacao
--    Fecha a cotação, validando que todos os itens têm vencedor
--    com preço, e gera os pedidos de compra (1 por fornecedor).
--    Retorna os pedidos criados como JSON array.
-- ============================================================
create or replace function public.fechar_cotacao(p_cotacao_id uuid)
returns jsonb
language plpgsql
as $$
declare
  v_cotacao          public.cotacoes;
  v_itens_sem_venc   int;
  v_itens_sem_preco  int;
  v_fornecedor_id    uuid;
  v_pedido           public.pedidos_compra;
  v_pedidos          jsonb := '[]'::jsonb;
  v_cf               public.cotacao_fornecedores;
begin
  select * into v_cotacao
    from public.cotacoes where id = p_cotacao_id;

  if not found then
    raise exception 'Cotação não encontrada';
  end if;
  if v_cotacao.status <> 'aberta' then
    raise exception 'Apenas cotações abertas podem ser fechadas (status: %)', v_cotacao.status;
  end if;

  -- Valida: todo item tem exatamente um vencedor.
  select count(*) into v_itens_sem_venc
  from public.requisicao_itens ri
  where ri.requisicao_id = v_cotacao.requisicao_id
    and not exists (
      select 1 from public.cotacao_propostas cp
       where cp.cotacao_id = p_cotacao_id
         and cp.requisicao_item_id = ri.id
         and cp.vencedor
    );

  if v_itens_sem_venc > 0 then
    raise exception 'Há % item(ns) sem fornecedor vencedor selecionado', v_itens_sem_venc;
  end if;

  -- Valida: todo vencedor tem preço preenchido.
  select count(*) into v_itens_sem_preco
  from public.cotacao_propostas
  where cotacao_id = p_cotacao_id
    and vencedor
    and preco_unitario is null;

  if v_itens_sem_preco > 0 then
    raise exception 'Há % vencedor(es) sem preço preenchido', v_itens_sem_preco;
  end if;

  -- Para cada fornecedor vencedor, cria um pedido de compra.
  for v_fornecedor_id in
    select distinct cp.fornecedor_id
      from public.cotacao_propostas cp
     where cp.cotacao_id = p_cotacao_id and cp.vencedor
  loop
    -- Busca as condições negociadas por este fornecedor na cotação.
    select * into v_cf
      from public.cotacao_fornecedores
     where cotacao_id = p_cotacao_id and fornecedor_id = v_fornecedor_id;

    insert into public.pedidos_compra
      (cotacao_id, fornecedor_id, valor_frete, condicao_pagamento)
    values
      (p_cotacao_id, v_fornecedor_id,
       coalesce(v_cf.frete, 0),
       v_cf.condicao_pagamento)
    returning * into v_pedido;

    -- Itens do pedido a partir das propostas vencedoras deste fornecedor.
    insert into public.pedido_compra_itens
      (pedido_id, produto_id, quantidade, preco_unitario)
    select
      v_pedido.id,
      ri.produto_id,
      ri.quantidade,
      cp.preco_unitario
    from public.cotacao_propostas cp
    join public.requisicao_itens ri on ri.id = cp.requisicao_item_id
    where cp.cotacao_id = p_cotacao_id
      and cp.fornecedor_id = v_fornecedor_id
      and cp.vencedor;

    v_pedidos := v_pedidos || to_jsonb(v_pedido);
  end loop;

  -- Fecha a cotação e atualiza a requisição.
  update public.cotacoes  set status = 'fechada' where id = p_cotacao_id;
  update public.requisicoes set status = 'cotada'
   where id = v_cotacao.requisicao_id;

  return v_pedidos;
end;
$$;

grant execute on function public.fechar_cotacao(uuid) to authenticated;

-- ============================================================
-- 3. registrar_recebimento
--    Registra uma entrega (parcial ou total) para um pedido.
--    p_itens: [{"pedido_item_id": "uuid", "quantidade_recebida": N}]
--    Valida saldo, valida total vs. XML, gera lotes, atualiza pedido.
-- ============================================================
create or replace function public.registrar_recebimento(
  p_pedido_id      uuid,
  p_nota_fiscal_id uuid,
  p_observacao     text,
  p_itens          jsonb
)
returns public.recebimentos
language plpgsql
as $$
declare
  v_recebimento    public.recebimentos;
  v_pedido         public.pedidos_compra;
  v_nf_qtd_total   numeric;
  v_conf_total     numeric := 0;
  v_item           jsonb;
  v_pedido_item    public.pedido_compra_itens;
  v_saldo          numeric;
  v_produto        public.produtos;
  v_novo_seq       int;
  v_lote_codigo    text;
  v_lote_id        uuid;
  v_todos_recebidos boolean;
begin
  if p_itens is null or jsonb_array_length(p_itens) = 0 then
    raise exception 'Informe ao menos um item para receber';
  end if;

  select * into v_pedido from public.pedidos_compra where id = p_pedido_id;
  if not found then
    raise exception 'Pedido não encontrado';
  end if;
  if v_pedido.status in ('recebido', 'cancelado') then
    raise exception 'Pedido já % — não é possível registrar recebimento',
      v_pedido.status;
  end if;

  -- Pré-valida todos os itens antes de gravar qualquer coisa.
  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    select * into v_pedido_item
      from public.pedido_compra_itens
     where id = (v_item ->> 'pedido_item_id')::uuid;

    if not found then
      raise exception 'Item de pedido não encontrado: %', v_item ->> 'pedido_item_id';
    end if;

    v_saldo := v_pedido_item.quantidade - v_pedido_item.quantidade_recebida;
    if (v_item ->> 'quantidade_recebida')::numeric > v_saldo then
      select nome, variacao into v_produto.nome, v_produto.variacao
        from public.produtos where id = v_pedido_item.produto_id;
      raise exception 'Quantidade acima do saldo para "%": saldo = %, tentativa = %',
        coalesce(v_produto.nome || case when v_produto.variacao is not null
          then ' — ' || v_produto.variacao else '' end, v_pedido_item.produto_id::text),
        v_saldo,
        (v_item ->> 'quantidade_recebida')::numeric;
    end if;

    v_conf_total := v_conf_total + (v_item ->> 'quantidade_recebida')::numeric;
  end loop;

  -- Valida total conferido vs. total do XML (quando NF tem XML).
  if p_nota_fiscal_id is not null then
    select quantidade_total into v_nf_qtd_total
      from public.notas_fiscais where id = p_nota_fiscal_id;

    if v_nf_qtd_total is not null and v_conf_total <> v_nf_qtd_total then
      raise exception
        'Total conferido (%) difere do total do XML da NF-e (%). Revise os itens.',
        v_conf_total, v_nf_qtd_total;
    end if;
  end if;

  -- Cria o cabeçalho do recebimento.
  insert into public.recebimentos (pedido_id, nota_fiscal_id, observacao)
  values (p_pedido_id, p_nota_fiscal_id,
          nullif(btrim(coalesce(p_observacao, '')), ''))
  returning * into v_recebimento;

  -- Para cada item: gera lote e registra.
  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    select * into v_pedido_item
      from public.pedido_compra_itens
     where id = (v_item ->> 'pedido_item_id')::uuid;

    select * into v_produto from public.produtos where id = v_pedido_item.produto_id;

    -- Incremento atômico e transacional da sequência de lote por produto.
    -- UPDATE ... RETURNING trava a linha, evitando corrida entre recebimentos.
    -- Diferente de SEQUENCE, reverte se a transação falhar (sem números queimados).
    update public.produtos
       set ultimo_lote_seq = ultimo_lote_seq + 1
     where id = v_produto.id
    returning ultimo_lote_seq into v_novo_seq;

    v_lote_codigo := v_produto.sku || '-' || lpad(v_novo_seq::text, 5, '0');

    insert into public.lotes
      (codigo, produto_id, sequencia, recebimento_id, pedido_id,
       nota_fiscal_id, fornecedor_id, quantidade_recebida,
       quantidade_disponivel, custo_unitario)
    values
      (v_lote_codigo, v_produto.id, v_novo_seq, v_recebimento.id, p_pedido_id,
       p_nota_fiscal_id, v_pedido.fornecedor_id,
       (v_item ->> 'quantidade_recebida')::numeric,
       (v_item ->> 'quantidade_recebida')::numeric,
       v_pedido_item.preco_unitario)
    returning id into v_lote_id;

    insert into public.recebimento_itens
      (recebimento_id, pedido_item_id, quantidade_recebida, lote_id)
    values
      (v_recebimento.id,
       (v_item ->> 'pedido_item_id')::uuid,
       (v_item ->> 'quantidade_recebida')::numeric,
       v_lote_id);

    -- Atualiza a quantidade recebida no item do pedido.
    update public.pedido_compra_itens
       set quantidade_recebida = quantidade_recebida
           + (v_item ->> 'quantidade_recebida')::numeric
     where id = (v_item ->> 'pedido_item_id')::uuid;
  end loop;

  -- Recalcula o status do pedido.
  select bool_and(quantidade_recebida = quantidade)
    into v_todos_recebidos
    from public.pedido_compra_itens
   where pedido_id = p_pedido_id;

  update public.pedidos_compra
     set status = case when v_todos_recebidos then 'recebido' else 'recebido_parcial' end
   where id = p_pedido_id;

  return v_recebimento;
end;
$$;

grant execute on function public.registrar_recebimento(uuid, uuid, text, jsonb) to authenticated;
