import Image from "next/image";
import Link from "next/link";
import type { PageCard } from "@/lib/data/public";
import { cn, formatDate, PAGE_TYPE_LABEL } from "@/lib/utils";
import { EditLink } from "./owner";

export function TagPill({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-bg-muted px-2.5 py-0.5 text-xs font-medium text-fg-muted",
        className,
      )}
    >
      {name}
    </span>
  );
}

function Cover({ page, className }: { page: PageCard; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-bg-muted", className)}>
      {page.cover_url ? (
        <Image
          src={page.cover_url}
          alt=""
          fill
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-4xl">{page.icon ?? "📝"}</div>
      )}
    </div>
  );
}

/** Card de artigo/resumo da home: capa com o título por cima, subtítulo e data embaixo. */
export function ArticleCard({ page }: { page: PageCard }) {
  return (
    <div className="relative">
      <EditLink href={`/admin/pages/${page.id}`} className="absolute top-3 right-3 z-10" />
      <ArticleCardLink page={page} />
    </div>
  );
}

function ArticleCardLink({ page }: { page: PageCard }) {
  return (
    <Link href={`/journal/${page.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl shadow-[0_14px_36px_-18px_rgb(0_0_0/0.45)] transition group-hover:-translate-y-1">
        <Cover page={page} className="aspect-video" />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />
        <h3 className="absolute inset-x-0 bottom-0 p-4 font-semibold leading-snug text-white sm:text-lg">
          {page.icon && page.type === "summary" ? `${page.icon} ` : ""}
          {page.title}
        </h3>
      </div>
      {page.subtitle && <p className="mt-4 line-clamp-2 px-1 leading-relaxed text-fg-muted">{page.subtitle}</p>}
      <p className="mt-2 px-1 text-sm text-fg-muted/80">{formatDate(page.published_at)}</p>
    </Link>
  );
}

/** Linha da listagem do /journal. */
export function JournalItem({ page }: { page: PageCard }) {
  return (
    <Link
      href={`/journal/${page.slug}`}
      className="group flex gap-4 rounded-2xl p-3 transition hover:bg-bg-muted sm:gap-5"
    >
      <Cover page={page} className="hidden aspect-[4/3] w-36 shrink-0 rounded-xl sm:block" />
      <div className="min-w-0 py-1">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
          <span className="font-medium text-accent">{PAGE_TYPE_LABEL[page.type]}</span>
          <span>·</span>
          <time dateTime={page.published_at ?? undefined}>{formatDate(page.published_at)}</time>
          <span>·</span>
          <span>{page.reading_minutes} min</span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight group-hover:text-accent">
          {page.icon && page.type === "summary" ? `${page.icon} ` : ""}
          {page.title}
        </h3>
        {page.subtitle && <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{page.subtitle}</p>}
        {page.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {page.tags.map((t) => (
              <TagPill key={t.id} name={`#${t.name}`} />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
