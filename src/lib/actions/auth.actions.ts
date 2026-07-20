"use server";

import { redirect } from "next/navigation";

import { actionError, actionSuccess, type ActionResult } from "@/lib/actions/action-response";
import { getErrorMessage } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/app/login/schema";
import { signupSchema } from "@/app/cadastro/schema";

export async function signInAction(values: unknown): Promise<ActionResult<null>> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error) {
      return actionError("E-mail ou senha inválidos");
    }

    return actionSuccess(null);
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function signUpAction(
  values: unknown
): Promise<ActionResult<{ precisaConfirmarEmail: boolean }>> {
  const parsed = signupSchema.safeParse(values);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Dados inválidos");
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      // O Supabase devolve mensagens em inglês; traduzimos as mais comuns.
      if (error.message.includes("already registered")) {
        return actionError("Este e-mail já está cadastrado.");
      }
      return actionError(error.message);
    }

    // Com a confirmação de e-mail ativa no Supabase, o signUp não devolve
    // sessão: o usuário precisa clicar no link enviado antes de entrar.
    return actionSuccess({ precisaConfirmarEmail: !data.session });
  } catch (error) {
    return actionError(getErrorMessage(error));
  }
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
