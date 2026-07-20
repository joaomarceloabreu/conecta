-- Cotações: cabeçalho, participantes e matriz de propostas (item × fornecedor).

create table if not exists public.cotacoes (
  id uuid primary key default gen_random_uuid(),
  requisicao_id uuid not null references public.requisicoes(id),
  status text not null default 'aberta'
    check (status in ('aberta', 'fechada', 'cancelada')),
  observacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Garante uma cotação aberta por requisição (mas permite histó rico de fechadas).
create unique index cotacoes_requisicao_aberta_idx
  on public.cotacoes (requisicao_id) where status = 'aberta';

create index cotacoes_requisicao_id_idx on public.cotacoes (requisicao_id);

-- Fornecedores que participam da cotação e as condições por fornecedor.
-- Frete, prazo e pagamento são negociados por pedido inteiro, não item a item.
create table if not exists public.cotacao_fornecedores (
  id uuid primary key default gen_random_uuid(),
  cotacao_id uuid not null references public.cotacoes(id) on delete cascade,
  fornecedor_id uuid not null references public.fornecedores(id),
  frete numeric(12, 2) not null default 0 check (frete >= 0),
  prazo_entrega_dias int,
  condicao_pagamento text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cotacao_fornecedores_uk unique (cotacao_id, fornecedor_id)
);

create index cotacao_fornecedores_cotacao_id_idx on public.cotacao_fornecedores (cotacao_id);

-- Célula da matriz: preço de um item proposto por um fornecedor.
-- Criada em lote quando a cotação abre (produto cartesiano itens × fornecedores),
-- então a tela de preenchimento só faz UPDATE — sem risco de célula faltante.
create table if not exists public.cotacao_propostas (
  id uuid primary key default gen_random_uuid(),
  cotacao_id uuid not null references public.cotacoes(id) on delete cascade,
  requisicao_item_id uuid not null references public.requisicao_itens(id),
  fornecedor_id uuid not null references public.fornecedores(id),
  preco_unitario numeric(12, 2) check (preco_unitario > 0),  -- null = não cotou
  vencedor boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cotacao_propostas_uk unique (cotacao_id, requisicao_item_id, fornecedor_id)
);

-- Garante no máximo um vencedor por item da cotação.
create unique index cotacao_propostas_vencedor_idx
  on public.cotacao_propostas (cotacao_id, requisicao_item_id) where vencedor;

create index cotacao_propostas_cotacao_id_idx on public.cotacao_propostas (cotacao_id);

-- RLS

alter table public.cotacoes enable row level security;
alter table public.cotacao_fornecedores enable row level security;
alter table public.cotacao_propostas enable row level security;

create policy "Authenticated users can read cotacoes"
  on public.cotacoes for select to authenticated using (true);
create policy "Authenticated users can insert cotacoes"
  on public.cotacoes for insert to authenticated with check (true);
create policy "Authenticated users can update cotacoes"
  on public.cotacoes for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete cotacoes"
  on public.cotacoes for delete to authenticated using (true);

create policy "Authenticated users can read cotacao_fornecedores"
  on public.cotacao_fornecedores for select to authenticated using (true);
create policy "Authenticated users can insert cotacao_fornecedores"
  on public.cotacao_fornecedores for insert to authenticated with check (true);
create policy "Authenticated users can update cotacao_fornecedores"
  on public.cotacao_fornecedores for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete cotacao_fornecedores"
  on public.cotacao_fornecedores for delete to authenticated using (true);

create policy "Authenticated users can read cotacao_propostas"
  on public.cotacao_propostas for select to authenticated using (true);
create policy "Authenticated users can insert cotacao_propostas"
  on public.cotacao_propostas for insert to authenticated with check (true);
create policy "Authenticated users can update cotacao_propostas"
  on public.cotacao_propostas for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete cotacao_propostas"
  on public.cotacao_propostas for delete to authenticated using (true);

-- Triggers

create trigger set_cotacoes_updated_at
  before update on public.cotacoes
  for each row execute function public.set_updated_at();

create trigger set_cotacao_fornecedores_updated_at
  before update on public.cotacao_fornecedores
  for each row execute function public.set_updated_at();

create trigger set_cotacao_propostas_updated_at
  before update on public.cotacao_propostas
  for each row execute function public.set_updated_at();
