-- Notas fiscais e recebimentos (entrega parcial: N recebimentos por pedido).

-- Armazena a NF-e em 4 modos: XML, chave, manual, sem nota.
-- O XML é guardado no Supabase Storage; aqui ficam os metadados.
create table if not exists public.notas_fiscais (
  id uuid primary key default gen_random_uuid(),
  fornecedor_id uuid not null references public.fornecedores(id),
  origem text not null check (origem in ('xml', 'chave', 'manual', 'sem_nota')),
  chave text unique,               -- 44 dígitos, null quando sem NF
  numero text,
  serie text,
  data_emissao date,
  valor_total numeric(12, 2),
  -- Soma de qCom dos itens do XML; usada para validar o total conferido.
  quantidade_total numeric,
  xml_path text,                   -- path no bucket 'notas-fiscais' do Storage
  created_at timestamptz not null default now()
);

create index notas_fiscais_fornecedor_id_idx on public.notas_fiscais (fornecedor_id);

-- Cabeçalho do recebimento (associa pedido + NF).
create table if not exists public.recebimentos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  pedido_id uuid not null references public.pedidos_compra(id),
  nota_fiscal_id uuid references public.notas_fiscais(id),  -- null = sem nota
  observacao text,
  created_at timestamptz not null default now()
);

create index recebimentos_pedido_id_idx on public.recebimentos (pedido_id);

-- Itens do recebimento: o que chegou de cada item do pedido.
create table if not exists public.recebimento_itens (
  id uuid primary key default gen_random_uuid(),
  recebimento_id uuid not null references public.recebimentos(id) on delete cascade,
  pedido_item_id uuid not null references public.pedido_compra_itens(id),
  quantidade_recebida numeric not null check (quantidade_recebida > 0),
  lote_id uuid,  -- FK inserido após criação da tabela lotes (migration 0700)
  created_at timestamptz not null default now()
);

create index recebimento_itens_recebimento_id_idx on public.recebimento_itens (recebimento_id);
create index recebimento_itens_pedido_item_id_idx on public.recebimento_itens (pedido_item_id);

-- RLS

alter table public.notas_fiscais enable row level security;
alter table public.recebimentos enable row level security;
alter table public.recebimento_itens enable row level security;

create policy "Authenticated users can read notas_fiscais"
  on public.notas_fiscais for select to authenticated using (true);
create policy "Authenticated users can insert notas_fiscais"
  on public.notas_fiscais for insert to authenticated with check (true);
create policy "Authenticated users can update notas_fiscais"
  on public.notas_fiscais for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete notas_fiscais"
  on public.notas_fiscais for delete to authenticated using (true);

create policy "Authenticated users can read recebimentos"
  on public.recebimentos for select to authenticated using (true);
create policy "Authenticated users can insert recebimentos"
  on public.recebimentos for insert to authenticated with check (true);
create policy "Authenticated users can update recebimentos"
  on public.recebimentos for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete recebimentos"
  on public.recebimentos for delete to authenticated using (true);

create policy "Authenticated users can read recebimento_itens"
  on public.recebimento_itens for select to authenticated using (true);
create policy "Authenticated users can insert recebimento_itens"
  on public.recebimento_itens for insert to authenticated with check (true);
create policy "Authenticated users can update recebimento_itens"
  on public.recebimento_itens for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete recebimento_itens"
  on public.recebimento_itens for delete to authenticated using (true);
