"use client";

import { createContext, useContext, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilePlus2, Files, Loader2, LogOut, Pencil, UserRound } from "lucide-react";
import { createPage } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import type { PageType } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

// O site público é estático (ISR); quem é a dona só dá para saber no navegador.
// Logada, o próprio site vira o "admin": aparecem botões de editar e criar.

const OwnerContext = createContext(false);

export function OwnerProvider({ children }: { children: React.ReactNode }) {
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: isOwner } = await supabase.rpc("is_owner");
      setOwner(isOwner === true);
    });
  }, []);

  return <OwnerContext.Provider value={owner}>{children}</OwnerContext.Provider>;
}

export function useOwner() {
  return useContext(OwnerContext);
}

export function OwnerOnly({ children }: { children: React.ReactNode }) {
  return useOwner() ? children : null;
}

const pillClass =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-3 py-1.5 font-sans text-xs font-medium tracking-normal text-fg-muted shadow-sm transition hover:border-accent/50 hover:text-accent";

/** Botão "Editar" que leva para a tela de edição. Só aparece para a dona. */
export function EditLink({ href, label = "Editar", className }: { href: string; label?: string; className?: string }) {
  if (!useOwner()) return null;
  return (
    <Link href={href} className={cn(pillClass, className)}>
      <Pencil className="size-3.5" />
      {label}
    </Link>
  );
}

/** Cria uma página (rascunho) e abre o editor estilo Notion. */
export function NewPageButton({ type, label, className }: { type: PageType; label: string; className?: string }) {
  const owner = useOwner();
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!owner) return null;

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const node = await createPage(null, type);
          router.push(`/admin/pages/${node.id}`);
        })
      }
      className={cn(pillClass, "disabled:opacity-60", className)}
    >
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : <FilePlus2 className="size-3.5" />}
      {label}
    </button>
  );
}

/** Barra flutuante do modo edição. */
export function OwnerBar() {
  if (!useOwner()) return null;

  const item = "inline-flex items-center gap-1.5 rounded-full px-3 py-2 transition hover:bg-white/10";
  return (
    <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-node p-1.5 font-sans text-sm tracking-normal text-node-fg shadow-2xl">
        <span className="hidden items-center gap-2 px-3 sm:flex">
          <span className="size-2 rounded-full bg-marker" />
          Modo edição
        </span>
        <NewPageButton type="article" label="Novo artigo" className="border-transparent bg-transparent text-node-fg shadow-none hover:bg-white/10 hover:text-node-fg" />
        <Link href="/admin/pages" className={item}>
          <Files className="size-4" /> Páginas
        </Link>
        <Link href="/admin/profile" className={item}>
          <UserRound className="size-4" /> Perfil
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className={item} aria-label="Sair" title="Sair">
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
