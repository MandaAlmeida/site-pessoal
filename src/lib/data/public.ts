import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { Experience, PageType, Profile, RoadmapItem, Tag } from "@/lib/supabase/database.types";

// Consultas do site público. Sempre com o cliente anônimo: o RLS só
// devolve páginas publicadas do tipo artigo/resumo.

const CARD_FIELDS =
  "id, slug, title, subtitle, icon, cover_url, type, published_at, reading_minutes, page_tags(tags(id, name, slug))";

export type PageCard = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  icon: string | null;
  cover_url: string | null;
  type: PageType;
  published_at: string | null;
  reading_minutes: number;
  tags: Pick<Tag, "id" | "name" | "slug">[];
};

export type SocialLink = { platform: string; url: string };
export type Featured = {
  label?: string;
  title: string;
  description?: string;
  url: string;
  thumbnail_url?: string;
};

type RawCard = Omit<PageCard, "tags" | "slug"> & {
  slug: string | null;
  page_tags: { tags: PageCard["tags"][number] | null }[];
};

function toCard(row: RawCard): PageCard {
  return {
    ...row,
    slug: row.slug ?? row.id,
    tags: row.page_tags.map((pt) => pt.tags).filter((t): t is PageCard["tags"][number] => Boolean(t)),
  };
}

export const getProfile = cache(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase.from("profiles").select("*").limit(1).maybeSingle();
  if (!data) return null;
  return {
    ...data,
    socials: (Array.isArray(data.socials) ? data.socials : []) as SocialLink[],
    featured: (data.featured ?? null) as Featured | null,
  } satisfies Omit<Profile, "socials" | "featured"> & { socials: SocialLink[]; featured: Featured | null };
});

export type PublicProfile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

export async function getLatest(type: PageType, limit: number): Promise<PageCard[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("pages")
    .select(CARD_FIELDS)
    .eq("status", "published")
    .eq("type", type)
    .order("published_at", { ascending: false })
    .limit(limit);
  return ((data ?? []) as unknown as RawCard[]).map(toCard);
}

export const getExperiences = cache(async (): Promise<Experience[]> => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("position")
    .order("start_date", { ascending: false });
  return data ?? [];
});

export async function getRoadmap(): Promise<RoadmapItem[]> {
  const supabase = createPublicClient();
  const { data } = await supabase.from("roadmap_items").select("*").order("position");
  // `?? []` cobre bancos que ainda não rodaram a migration de subtópicos.
  return (data ?? []).map((item) => ({ ...item, subtopics: Array.isArray(item.subtopics) ? item.subtopics : [] }));
}

export async function getTags(): Promise<Tag[]> {
  const supabase = createPublicClient();
  const { data } = await supabase.from("tags").select("*").order("name");
  return data ?? [];
}

export const JOURNAL_PAGE_SIZE = 9;

export async function searchJournal(params: {
  q?: string;
  tag?: string;
  type?: PageType;
  page?: number;
}): Promise<{ items: PageCard[]; total: number }> {
  const supabase = createPublicClient();
  const page = Math.max(1, params.page ?? 1);
  const from = (page - 1) * JOURNAL_PAGE_SIZE;

  let query = supabase
    .from("pages")
    .select(CARD_FIELDS, { count: "exact" })
    .eq("status", "published")
    .in("type", params.type ? [params.type] : ["article", "summary"]);

  if (params.tag) {
    const { data: tag } = await supabase.from("tags").select("id").eq("slug", params.tag).maybeSingle();
    if (!tag) return { items: [], total: 0 };
    const { data: links } = await supabase.from("page_tags").select("page_id").eq("tag_id", tag.id);
    const ids = (links ?? []).map((l) => l.page_id);
    if (!ids.length) return { items: [], total: 0 };
    query = query.in("id", ids);
  }

  if (params.q?.trim()) {
    query = query.textSearch("fts", params.q.trim(), { type: "websearch", config: "pt" });
  }

  const { data, count } = await query
    .order("published_at", { ascending: false })
    .range(from, from + JOURNAL_PAGE_SIZE - 1);

  return { items: ((data ?? []) as unknown as RawCard[]).map(toCard), total: count ?? 0 };
}

export const getPublishedPage = cache(async (slug: string) => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("pages")
    .select("*, page_tags(tags(id, name, slug))")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  const { page_tags, ...page } = data as typeof data & { page_tags: RawCard["page_tags"] };
  return { ...page, tags: toCard({ ...(page as unknown as RawCard), page_tags }).tags };
});

export async function getPublishedSlugs() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("pages")
    .select("slug, updated_at")
    .eq("status", "published")
    .not("slug", "is", null);
  return (data ?? []) as { slug: string; updated_at: string }[];
}
