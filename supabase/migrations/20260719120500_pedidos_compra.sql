-- Adiciona contador de lote em produtos (incrementado atomicamente no recebimento).
alter table public.produtos
  add column if not exists ultimo_lote_seq int not null default 0;

-- Pedidos de compra gerados ao fechar a cotação.
create table if not exists public.pedidos_compra (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  cotacao_id uuid not null references public.cotacoes(id),
  fornecedor_id uuid not null references public.fornecedores(id),
  status text not null default 'aguardando_nf'
    check (status in ('aguardando_nf', 'recebido_parcial', 'recebido', 'cancelado')),
  valor_frete numeric(12, 2) not null default 0 check (valor_frete >= 0),
  condicao_pagamento text,
  observacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pedidos_compra_cotacao_id_idx on public.pedidos_compra (cotacao_id);
create index pedidos_compra_fornecedor_id_idx on public.pedidos_compra (fornecedor_id);

-- Itens do pedido, com controle de quantidade já recebida (entrega parcial).
-- O CHECK garante no banco que nunca se recebe acima do pedido.
create table if not exists public.pedido_compra_itens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos_compra(id) on delete cascade,
  produto_id uuid not null references public.produtos(id),
  quantidade numeric not null check (quantidade > 0),
  preco_unitario numeric(12, 2) not null check (preco_unitario > 0),
  quantidade_recebida numeric not null default 0 check (quantidade_recebida >= 0),
  constraint pedido_item_saldo_ck check (quantidade_recebida <= quantidade),
  created_at timestamptz not null default now()
);

create index pedido_compra_itens_pedido_id_idx on public.pedido_compra_itens (pedido_id);

-- RLS

alter table public.pedidos_compra enable row level security;
alter table public.pedido_compra_itens enable row level security;

create policy "Authenticated users can read pedidos_compra"
  on public.pedidos_compra for select to authenticated using (true);
create policy "Authenticated users can insert pedidos_compra"
  on public.pedidos_compra for insert to authenticated with check (true);
create policy "Authenticated users can update pedidos_compra"
  on public.pedidos_compra for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete pedidos_compra"
  on public.pedidos_compra for delete to authenticated using (true);

create policy "Authenticated users can read pedido_compra_itens"
  on public.pedido_compra_itens for select to authenticated using (true);
create policy "Authenticated users can insert pedido_compra_itens"
  on public.pedido_compra_itens for insert to authenticated with check (true);
create policy "Authenticated users can update pedido_compra_itens"
  on public.pedido_compra_itens for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete pedido_compra_itens"
  on public.pedido_compra_itens for delete to authenticated using (true);

-- Triggers

create trigger set_pedidos_compra_updated_at
  before update on public.pedidos_compra
  for each row execute function public.set_updated_at();
