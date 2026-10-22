import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-sm">
        <p className="text-4xl">🔐</p>
        <h1 className="mt-4 font-display text-2xl font-semibold">Área do autor</h1>
        <p className="mt-1 mb-6 text-sm text-fg-muted">Entre com o e-mail e a senha cadastrados no Supabase.</p>
        <LoginForm next={typeof next === "string" ? next : "/"} error={typeof error === "string" ? error : undefined} />
        <Link href="/" className="mt-8 block text-center text-sm text-fg-muted hover:text-fg">
          ← Voltar ao site
        </Link>
      </div>
    </div>
  );
}
