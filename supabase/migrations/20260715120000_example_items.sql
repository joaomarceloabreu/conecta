-- Tabela de referência para o módulo "Itens de exemplo".
-- Use este arquivo como modelo ao criar as tabelas dos próximos CRUDs.

create table if not exists public.example_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.example_items enable row level security;

create policy "Authenticated users can read example_items"
  on public.example_items for select
  to authenticated
  using (true);

create policy "Authenticated users can insert example_items"
  on public.example_items for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update example_items"
  on public.example_items for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete example_items"
  on public.example_items for delete
  to authenticated
  using (true);

-- Função reutilizável: anexe a mesma trigger em novas tabelas que
-- precisem manter "updated_at" sincronizado automaticamente.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_example_items_updated_at
  before update on public.example_items
  for each row
  execute function public.set_updated_at();
