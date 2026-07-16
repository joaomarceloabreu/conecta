# Conecta Logística

Sistema de gestão logística. Next.js (App Router) + Supabase.

## Stack

- **Next.js 16** (App Router, Server Actions, Turbopack) + React 19 + TypeScript
- **Supabase** (`@supabase/ssr`) para banco de dados, autenticação e RLS
- **Tailwind CSS 4** + **shadcn/ui** (base-ui) para os componentes
- **react-hook-form** + **zod** para formulários e validação
- **@tanstack/react-table** para tabelas com busca/ordenação/paginação

## Configuração

1. Copie `.env.local.example` para `.env.local` e preencha com as credenciais do projeto Supabase (Project Settings → API):

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   ```

2. Aplique as migrations em `supabase/migrations/` no projeto Supabase (via SQL Editor do dashboard ou `supabase db push` usando a CLI).

3. Depois que as tabelas existirem no Supabase, regenere os tipos (substitui o stub manual em `src/types/database.types.ts`):

   ```bash
   npx supabase gen types typescript --project-id <ref> --schema public > src/types/database.types.ts
   ```

4. Rode o projeto:

   ```bash
   npm run dev
   ```

## Arquitetura

```
src/
  app/
    login/                    rota pública de login
    dashboard/                rotas protegidas (exige sessão)
      layout.tsx               shell com sidebar + header
      example-items/           módulo de CRUD de referência (copie este padrão)
        page.tsx                 Server Component: busca dados via service
        schema.ts                schema zod (fonte única de validação)
        actions.ts                Server Actions (create/update/delete)
        _components/              form, dialog, tabela e colunas do módulo
  components/
    ui/                       componentes shadcn/ui (não editar à mão, usar `npx shadcn add`)
    layout/                   sidebar, header, nav, theme toggle
    shared/                   componentes genéricos reutilizáveis (PageHeader, EmptyState, ConfirmDialog)
    data-table/               tabela genérica (@tanstack/react-table) usada por todos os módulos
  services/                   camada de acesso a dados (repository pattern), um arquivo por domínio
  lib/
    supabase/                 clientes Supabase (browser, server, middleware)
    actions/                  helpers de Server Actions (ActionResult, auth actions)
    env.ts                    validação das variáveis de ambiente (zod)
    errors.ts                 normalização de mensagens de erro
  types/database.types.ts     tipos do banco (gerados pela Supabase CLI)
  config/site.ts               nome do app e itens de navegação
supabase/migrations/          migrations SQL (uma por tabela/alteração)
```

### Regras da arquitetura

- **Componentes nunca acessam o Supabase diretamente.** Toda leitura/escrita passa pela camada `src/services/*.service.ts`, que é `server-only` (o build quebra se for importada de um Client Component).
- **Toda tabela tem RLS habilitada** com policies explícitas — veja `supabase/migrations/20260715120000_example_items.sql` como modelo.
- **Mutações são Server Actions**, sempre retornando `ActionResult<T>` (`src/lib/actions/action-response.ts`), nunca lançando exceção para o client — o form sempre sabe mostrar `toast.success`/`toast.error`.
- **Validação é feita uma vez** com zod (`schema.ts` de cada módulo) e reaproveitada no client (react-hook-form) e no server (dentro da Server Action), evitando duplicar regras.

### Como criar um novo CRUD

Use `src/app/dashboard/example-items/` como modelo e repita a receita para a nova entidade:

1. Crie a migration em `supabase/migrations/` (tabela + RLS + policies).
2. Regenere `src/types/database.types.ts`.
3. Crie `src/services/<entidade>.service.ts` com as funções `list`/`create`/`update`/`delete`.
4. Crie a pasta `src/app/dashboard/<entidade>/` com `schema.ts`, `actions.ts`, `page.tsx` e `_components/` (form, dialog, tabela, colunas), copiando os arquivos de `example-items` e ajustando os campos.
5. Adicione o item no menu em `src/config/site.ts`.

## Autenticação

O middleware (`middleware.ts` + `src/lib/supabase/middleware.ts`) protege todas as rotas em `/dashboard`, redirecionando para `/login` quando não há sessão. Use `src/lib/actions/auth.actions.ts` para login/logout — não chame `supabase.auth` diretamente em componentes.
