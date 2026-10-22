"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { status: "idle" | "error"; message?: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  // Mesma mensagem para e-mail inexistente e senha errada, para não revelar quais e-mails existem.
  if (error) {
    const message =
      error.code === "over_request_rate_limit"
        ? "Muitas tentativas. Espere um pouco e tente de novo."
        : "E-mail ou senha incorretos.";
    return { status: "error", message };
  }

  // Depois do login, volta para o site (que vira o modo edição) ou para a tela do admin pedida.
  redirect(next.startsWith("/admin/") ? next : "/");
}
