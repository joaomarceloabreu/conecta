-- Cadastro de produtos.
-- Identidade do produto = nome + variacao. Ex.: "Porta / Marrom" e "Porta / Azul"
-- sao dois produtos distintos, cada um com seu proprio SKU.

-- Sequence que alimenta o SKU no formato I00001.
create sequence if not exists public.produtos_sku_seq;

create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  -- SKU gerado pelo banco: nextval nao e imutavel, entao nao pode ser coluna
  -- "generated always as"; o default na coluna e o caminho correto e mantem a
  -- geracao atomica (sem corrida entre usuarios simultaneos).
  sku text not null unique
    default 'I' || lpad(nextval('public.produtos_sku_seq')::text, 5, '0'),
  nome text not null,
  variacao text,
  codigo_barras text,
  unidade text not null default 'un'
    check (unidade in ('un', 'kg', 'cx', 'l', 'pct')),
  categoria text,
  status text not null default 'ativo' check (status in ('ativo', 'inativo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- "nulls not distinct" (PG 15+) e necessario porque, por padrao, o Postgres
  -- trata dois NULL como diferentes e permitiria cadastrar "Porta" sem
  -- variacao duas vezes.
  constraint produtos_nome_variacao_key unique nulls not distinct (nome, variacao)
);

-- Faz a sequence ser removida junto com a tabela.
alter sequence public.produtos_sku_seq owned by public.produtos.sku;

alter table public.produtos enable row level security;

create policy "Authenticated users can read produtos"
  on public.produtos for select
  to authenticated
  using (true);

create policy "Authenticated users can insert produtos"
  on public.produtos for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update produtos"
  on public.produtos for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete produtos"
  on public.produtos for delete
  to authenticated
  using (true);

create trigger set_produtos_updated_at
  before update on public.produtos
  for each row
  execute function public.set_updated_at();
