"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createPage } from "@/app/admin/actions";
import type { PageType } from "@/lib/supabase/database.types";
import { useAdmin } from "./admin-context";

const OPTIONS: { type: PageType; emoji: string; label: string; hint: string }[] = [
  { type: "article", emoji: "✍️", label: "Novo artigo", hint: "Texto longo para o journal" },
  { type: "summary", emoji: "📚", label: "Novo resumo", hint: "Livro, curso ou aula" },
  { type: "note", emoji: "🗒️", label: "Nova nota", hint: "Privada, nunca publicada" },
];

export function NewPageButtons() {
  const router = useRouter();
  const { addNode } = useAdmin();
  const [pending, start] = useTransition();

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {OPTIONS.map((o) => (
        <button
          key={o.type}
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const node = await createPage(null, o.type);
              addNode(node);
              router.push(`/admin/pages/${node.id}`);
            })
          }
          className="rounded-2xl border border-border bg-bg-elevated p-4 text-left transition hover:-translate-y-0.5 hover:border-accent/50 disabled:opacity-60"
        >
          <span className="text-2xl">{o.emoji}</span>
          <span className="mt-2 block font-medium">{o.label}</span>
          <span className="text-sm text-fg-muted">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}
