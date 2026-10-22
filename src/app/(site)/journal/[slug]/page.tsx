import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { TagPill } from "@/components/site/cards";
import { EditLink } from "@/components/site/owner";
import { TableOfContents } from "@/components/site/toc";
import { extractHeadings } from "@/lib/blocks/text";
import { asBlocks } from "@/lib/blocks/types";
import { getProfile, getPublishedPage, getPublishedSlugs } from "@/lib/data/public";
import { formatDate, PAGE_TYPE_LABEL, siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  const pages = await getPublishedSlugs();
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [page, profile] = await Promise.all([getPublishedPage(slug), getProfile()]);
  if (!page) return { title: "Não encontrado" };

  const description = page.subtitle || page.plain_text.slice(0, 160);
  return {
    title: page.title,
    description,
    alternates: { canonical: `/journal/${slug}` },
    authors: profile ? [{ name: profile.full_name }] : undefined,
    keywords: page.tags.map((t) => t.name),
    openGraph: {
      type: "article",
      title: page.title,
      description,
      url: siteUrl(`/journal/${slug}`),
      publishedTime: page.published_at ?? undefined,
      modifiedTime: page.updated_at,
      tags: page.tags.map((t) => t.name),
      images: page.cover_url ? [{ url: page.cover_url }] : undefined,
    },
    twitter: { card: page.cover_url ? "summary_large_image" : "summary", title: page.title, description },
  };
}

export default async function ArticlePage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const [page, profile] = await Promise.all([getPublishedPage(slug), getProfile()]);
  if (!page) notFound();

  const blocks = asBlocks(page.content);
  const headings = extractHeadings(blocks).filter((h) => h.level <= 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: page.title,
    description: page.subtitle ?? undefined,
    image: page.cover_url ?? undefined,
    datePublished: page.published_at,
    dateModified: page.updated_at,
    author: profile ? { "@type": "Person", name: profile.full_name, url: siteUrl() } : undefined,
    mainEntityOfPage: siteUrl(`/journal/${slug}`),
  };

  return (
    <article className="pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {page.cover_url && (
        <div className="relative mx-auto mt-4 aspect-[3/1] max-w-6xl overflow-hidden sm:mt-6 sm:rounded-3xl">
          <Image src={page.cover_url} alt="" fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
        </div>
      )}

      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="mx-auto w-full max-w-[68ch]">
          <header className="pt-10 pb-8">
            <div className="mb-8 flex items-center justify-between gap-4">
              <Link href="/journal" className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition hover:text-fg">
                <ArrowLeft className="size-4" /> Journal
              </Link>
              <EditLink href={`/admin/pages/${page.id}`} />
            </div>
            {page.icon && <p className="mb-3 text-5xl">{page.icon}</p>}
            <p className="text-sm font-medium text-accent">{PAGE_TYPE_LABEL[page.type]}</p>
            <h1 className="mt-2 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              {page.title}
            </h1>
            {page.subtitle && <p className="mt-4 text-xl leading-relaxed text-fg-muted text-pretty">{page.subtitle}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
              <time dateTime={page.published_at ?? undefined}>{formatDate(page.published_at)}</time>
              <span>·</span>
              <span>⏱️ {page.reading_minutes} min de leitura</span>
              {page.tags.length > 0 && (
                <span className="flex flex-wrap gap-1.5 sm:ml-2">
                  {page.tags.map((t) => (
                    <Link key={t.id} href={`/journal?tag=${t.slug}`}>
                      <TagPill name={`#${t.name}`} className="hover:text-fg" />
                    </Link>
                  ))}
                </span>
              )}
            </div>
          </header>

          <BlockRenderer blocks={blocks} />
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 pt-28">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>
    </article>
  );
}
