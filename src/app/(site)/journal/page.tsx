import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { JournalItem } from "@/components/site/cards";
import { EmptyState } from "@/components/site/section";
import { JOURNAL_PAGE_SIZE, getTags, searchJournal } from "@/lib/data/public";
import type { PageType } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Journal",
  description: "Todos os artigos e resumos.",
  alternates: { canonical: "/journal" },
};

const TYPES: { value?: PageType; label: string }[] = [
  { label: "Tudo" },
  { value: "article", label: "✍️ Artigos" },
  { value: "summary", label: "📚 Resumos" },
];

type Filters = { q?: string; tag?: string; type?: PageType; page?: number };

function href(filters: Filters, patch: Partial<Filters>) {
  const next = { ...filters, page: undefined, ...patch };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.type) params.set("type", next.type);
  if (next.tag) params.set("tag", next.tag);
  if (next.page && next.page > 1) params.set("page", String(next.page));
  const qs = params.toString();
  return qs ? `/journal?${qs}` : "/journal";
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function JournalPage({ searchParams }: PageProps<"/journal">) {
  const sp = await searchParams;
  const typeParam = first(sp.type);
  const filters: Filters = {
    q: first(sp.q)?.slice(0, 100) || undefined,
    tag: first(sp.tag) || undefined,
    type: typeParam === "article" || typeParam === "summary" ? typeParam : undefined,
    page: Math.max(1, Number(first(sp.page)) || 1),
  };

  const [{ items, total }, tags] = await Promise.all([searchJournal(filters), getTags()]);
  const pages = Math.max(1, Math.ceil(total / JOURNAL_PAGE_SIZE));

  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <h1 className="font-display text-4xl font-semibold tracking-tight">📓 Journal</h1>
      <p className="mt-2 text-fg-muted">Artigos, resumos de livros, cursos e aulas.</p>

      <form action="/journal" className="relative mt-8">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-muted" />
        <input
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Buscar por título ou conteúdo…"
          className="h-12 w-full rounded-full border border-border bg-bg-elevated pr-4 pl-11 outline-none transition placeholder:text-fg-muted focus:border-accent focus:ring-4 focus:ring-ring"
        />
        {filters.type && <input type="hidden" name="type" value={filters.type} />}
        {filters.tag && <input type="hidden" name="tag" value={filters.tag} />}
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {TYPES.map((t) => (
          <Link
            key={t.label}
            href={href(filters, { type: t.value })}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm transition",
              filters.type === t.value ? "bg-fg text-bg" : "bg-bg-muted text-fg-muted hover:text-fg",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => {
            const active = filters.tag === t.slug;
            return (
              <Link
                key={t.id}
                href={href(filters, { tag: active ? undefined : t.slug })}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs transition",
                  active ? "border-accent bg-accent-soft text-accent" : "border-border text-fg-muted hover:border-fg-muted",
                )}
              >
                #{t.name}
              </Link>
            );
          })}
        </div>
      )}

      <p className="mt-8 mb-2 text-sm text-fg-muted">
        {total} {total === 1 ? "resultado" : "resultados"}
        {filters.q && (
          <>
            {" "}para “{filters.q}” ·{" "}
            <Link href={href(filters, { q: undefined })} className="underline hover:text-fg">
              limpar busca
            </Link>
          </>
        )}
      </p>

      {items.length ? (
        <div className="-mx-3 space-y-1">
          {items.map((page) => (
            <JournalItem key={page.id} page={page} />
          ))}
        </div>
      ) : (
        <EmptyState>Nada encontrado 🤔 Tente outra busca.</EmptyState>
      )}

      {pages > 1 && (
        <nav aria-label="Paginação" className="mt-10 flex items-center justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href(filters, { page: n })}
              aria-current={n === filters.page ? "page" : undefined}
              className={cn(
                "flex size-9 items-center justify-center rounded-full text-sm tabular-nums transition",
                n === filters.page ? "bg-fg text-bg" : "text-fg-muted hover:bg-bg-muted",
              )}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
