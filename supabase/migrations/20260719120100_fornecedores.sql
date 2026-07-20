-- Cadastro de fornecedores.

create table if not exists public.fornecedores (
  id uuid primary key default gen_random_uuid(),
  razao_social text not null,
  nome_fantasia text,
  cnpj text not null unique,
  email text,
  telefone text,
  contato text,
  status text not null default 'ativo' check (status in ('ativo', 'inativo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.fornecedores enable row level security;

create policy "Authenticated users can read fornecedores"
  on public.fornecedores for select
  to authenticated
  using (true);

create policy "Authenticated users can insert fornecedores"
  on public.fornecedores for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update fornecedores"
  on public.fornecedores for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete fornecedores"
  on public.fornecedores for delete
  to authenticated
  using (true);

create trigger set_fornecedores_updated_at
  before update on public.fornecedores
  for each row
  execute function public.set_updated_at();
