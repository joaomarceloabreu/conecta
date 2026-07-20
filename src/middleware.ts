import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

// IMPORTANTE: este arquivo precisa ficar em `src/`, ao lado de `app/`.
// Como o projeto usa o diretório `src/`, um middleware.ts na raiz do projeto é
// ignorado pelo Next.js — o efeito é silencioso e confuso: as rotas do
// dashboard deixam de ser protegidas e a sessão não é renovada, fazendo as
// Server Actions rodarem sem usuário (o Supabase cai no role `anon` e o RLS
// bloqueia toda escrita).
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
