-- Lotes e view de estoque.
-- Código do lote: {SKU do produto}-{sequência de 5 dígitos} → ex.: I00001-00001
-- A sequência é por produto (campo ultimo_lote_seq em produtos, incrementado
-- na função registrar_recebimento com UPDATE ... RETURNING — reverte com a
-- transação, ao contrário de SEQUENCE).

create table if not exists public.lotes (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,             -- I00001-00001
  produto_id uuid not null references public.produtos(id),
  sequencia int not null,
  recebimento_id uuid not null references public.recebimentos(id),
  pedido_id uuid not null references public.pedidos_compra(id),
  nota_fiscal_id uuid references public.notas_fiscais(id),
  fornecedor_id uuid not null references public.fornecedores(id),
  quantidade_recebida numeric not null check (quantidade_recebida > 0),
  -- Começa igual à recebida; decrementado pelas saídas (venda, devolução).
  quantidade_disponivel numeric not null check (quantidade_disponivel >= 0),
  custo_unitario numeric(12, 2) not null check (custo_unitario > 0),
  created_at timestamptz not null default now(),
  constraint lotes_produto_seq_uk unique (produto_id, sequencia)
);

create index lotes_produto_id_idx on public.lotes (produto_id);
create index lotes_pedido_id_idx on public.lotes (pedido_id);

-- Agora que lotes existe, adiciona a FK em recebimento_itens.
alter table public.recebimento_itens
  add constraint recebimento_itens_lote_id_fkey
    foreign key (lote_id) references public.lotes(id);

-- RLS

alter table public.lotes enable row level security;

create policy "Authenticated users can read lotes"
  on public.lotes for select to authenticated using (true);
create policy "Authenticated users can insert lotes"
  on public.lotes for insert to authenticated with check (true);
create policy "Authenticated users can update lotes"
  on public.lotes for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete lotes"
  on public.lotes for delete to authenticated using (true);

-- View de estoque: saldo disponível por produto, com custo médio ponderado.
-- security_invoker = on é obrigatório: sem ele a view roda com permissões do
-- dono e ignora o RLS das tabelas de base, expondo dados sem autenticação.
create or replace view public.vw_estoque
  with (security_invoker = on)
as
select
  p.id          as produto_id,
  p.sku,
  p.nome,
  p.variacao,
  p.unidade,
  coalesce(sum(l.quantidade_disponivel), 0)  as quantidade_disponivel,
  count(l.id)                                 as lotes_ativos,
  case
    when sum(l.quantidade_disponivel) > 0
    then sum(l.quantidade_disponivel * l.custo_unitario)
         / sum(l.quantidade_disponivel)
  end                                         as custo_medio
from public.produtos p
left join public.lotes l
  on l.produto_id = p.id and l.quantidade_disponivel > 0
group by p.id;
