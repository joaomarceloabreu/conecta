-- Requisicoes de compra: documento pai/filho (cabecalho + itens).
-- A requisicao nasce como "pendente" e segue para a fase de cotacao.

create table if not exists public.requisicoes (
  id uuid primary key default gen_random_uuid(),
  -- Numero sequencial legivel para o usuario (o id continua sendo o uuid).
  numero bigint generated always as identity unique,
  status text not null default 'pendente'
    check (status in ('pendente', 'em_cotacao', 'cotada', 'concluida', 'cancelada')),
  observacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.requisicao_itens (
  id uuid primary key default gen_random_uuid(),
  requisicao_id uuid not null
    references public.requisicoes(id) on delete cascade,
  produto_id uuid not null references public.produtos(id),
  quantidade numeric not null check (quantidade > 0),
  created_at timestamptz not null default now()
);

create index if not exists requisicao_itens_requisicao_id_idx
  on public.requisicao_itens (requisicao_id);

alter table public.requisicoes enable row level security;
alter table public.requisicao_itens enable row level security;

create policy "Authenticated users can read requisicoes"
  on public.requisicoes for select
  to authenticated
  using (true);

create policy "Authenticated users can insert requisicoes"
  on public.requisicoes for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update requisicoes"
  on public.requisicoes for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete requisicoes"
  on public.requisicoes for delete
  to authenticated
  using (true);

create policy "Authenticated users can read requisicao_itens"
  on public.requisicao_itens for select
  to authenticated
  using (true);

create policy "Authenticated users can insert requisicao_itens"
  on public.requisicao_itens for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update requisicao_itens"
  on public.requisicao_itens for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete requisicao_itens"
  on public.requisicao_itens for delete
  to authenticated
  using (true);

create trigger set_requisicoes_updated_at
  before update on public.requisicoes
  for each row
  execute function public.set_updated_at();
