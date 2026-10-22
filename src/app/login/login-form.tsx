"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signIn, type LoginState } from "./actions";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-bg-elevated px-3.5 outline-none focus:border-accent focus:ring-4 focus:ring-ring";

export function LoginForm({ next, error }: { next: string; error?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { status: "idle" });

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-medium" htmlFor="email">
        E-mail
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        autoFocus
        placeholder="voce@exemplo.com"
        className={inputClass}
      />
      <label className="block pt-1 text-sm font-medium" htmlFor="password">
        Senha
      </label>
      <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-fg font-medium text-bg transition hover:opacity-90 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Entrar
      </button>
      {(state.status === "error" || error) && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.message ?? "Sua sessão expirou. Entre de novo."}</p>
      )}
    </form>
  );
}
