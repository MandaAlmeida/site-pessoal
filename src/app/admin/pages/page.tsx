import Link from "next/link";
import { FileText } from "lucide-react";
import { NewPageButtons } from "@/components/admin/new-page-buttons";
import { requireOwner } from "@/lib/auth-server";
import { formatDate, PAGE_TYPE_LABEL } from "@/lib/utils";

export default async function PagesHome() {
  const { supabase } = await requireOwner();
  const [{ data: recent }, { count: published }, { count: drafts }] = await Promise.all([
    supabase.from("pages").select("id, title, icon, type, status, updated_at").order("updated_at", { ascending: false }).limit(8),
    supabase.from("pages").select("id", { count: "exact", head: true }).eq("status", "published").neq("type", "note"),
    supabase.from("pages").select("id", { count: "exact", head: true }).eq("status", "draft").neq("type", "note"),
  ]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="font-display text-3xl font-semibold">{greeting} ☀️</h1>
      <p className="mt-1 text-fg-muted">
        {published ?? 0} publicados · {drafts ?? 0} rascunhos · <kbd className="rounded border border-border px-1 text-xs">⌘K</kbd> para buscar
      </p>

      <div className="mt-8">
        <NewPageButtons />
      </div>

      <h2 className="mt-12 mb-3 text-sm font-medium text-fg-muted">Editados recentemente</h2>
      {recent?.length ? (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-bg-elevated">
          {recent.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/pages/${p.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-bg-muted/60">
                <span className="w-5 text-center">{p.icon ?? <FileText className="inline size-4 text-fg-muted" />}</span>
                <span className="min-w-0 flex-1 truncate">{p.title || "Sem título"}</span>
                <span className="hidden text-xs text-fg-muted sm:inline">{PAGE_TYPE_LABEL[p.type]}</span>
                <span
                  className={
                    p.status === "published"
                      ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300"
                      : "rounded-full bg-bg-muted px-2 py-0.5 text-xs text-fg-muted"
                  }
                >
                  {p.status === "published" ? "Publicado" : "Rascunho"}
                </span>
                <span className="w-24 text-right text-xs text-fg-muted tabular-nums">{formatDate(p.updated_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-fg-muted">Nenhuma página ainda. Crie a primeira acima 👆</p>
      )}
    </div>
  );
}
