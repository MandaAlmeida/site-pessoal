"use server";

import { requireOwner } from "@/lib/auth-server";
import { blocksToPlainText, readingMinutes } from "@/lib/blocks/text";
import { asBlocks } from "@/lib/blocks/types";
import { revalidateJournal } from "@/lib/revalidate";
import type { Json, Page, PageStatus, PageType } from "@/lib/supabase/database.types";
import { slugify } from "@/lib/utils";

/** Intervalo mínimo entre versões automáticas do histórico. */
const VERSION_INTERVAL_MS = 10 * 60 * 1000;
const MAX_VERSIONS = 50;

export type TreeNode = Pick<Page, "id" | "parent_id" | "position" | "title" | "icon" | "type" | "status">;

export type PagePatch = Partial<{
  title: string;
  icon: string | null;
  cover_url: string | null;
  content: Json;
  type: PageType;
  status: PageStatus;
  slug: string | null;
  subtitle: string | null;
  published_at: string | null;
}>;

export type SaveResult =
  | { ok: true; slug: string | null; status: PageStatus; published_at: string | null }
  | { ok: false; error: string };

// ---------------------------------------------------------------- páginas

export async function createPage(parentId: string | null, type: PageType = "note") {
  const { supabase, user } = await requireOwner();

  const siblings = supabase.from("pages").select("position").order("position", { ascending: false }).limit(1);
  const { data: last } = await (parentId ? siblings.eq("parent_id", parentId) : siblings.is("parent_id", null)).maybeSingle();

  const { data, error } = await supabase
    .from("pages")
    .insert({ owner_id: user.id, parent_id: parentId, position: (last?.position ?? -1) + 1, type })
    .select("id, parent_id, position, title, icon, type, status")
    .single();

  if (error) throw new Error(error.message);
  return data satisfies TreeNode;
}

export async function savePage(id: string, patch: PagePatch): Promise<SaveResult> {
  const { supabase } = await requireOwner();

  const { data: current } = await supabase.from("pages").select("title, slug, status").eq("id", id).single();
  if (!current) return { ok: false, error: "Página não encontrada." };

  const update: PagePatch & { plain_text?: string; reading_minutes?: number } = { ...patch };

  if (patch.slug !== undefined) {
    update.slug = patch.slug ? slugify(patch.slug) : null;
  }

  // Publicar exige slug: gera a partir do título se faltar.
  const nextStatus = patch.status ?? current.status;
  const nextSlug = update.slug !== undefined ? update.slug : current.slug;
  if (nextStatus === "published" && !nextSlug) {
    update.slug = slugify(patch.title ?? current.title) || id.slice(0, 8);
  }

  if (patch.content !== undefined) {
    const text = blocksToPlainText(asBlocks(patch.content));
    update.plain_text = text;
    update.reading_minutes = readingMinutes(text);
  }

  const { data: saved, error } = await supabase.from("pages").update(update).eq("id", id).select("slug, status, published_at").single();

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Já existe uma página com esse slug." };
    if (error.code === "23514") return { ok: false, error: "Slug inválido: use letras minúsculas, números e hífens." };
    return { ok: false, error: error.message };
  }

  if (patch.content !== undefined) await maybeSnapshot(id, patch.title ?? current.title, patch.content);

  if (current.status === "published" || saved.status === "published") {
    revalidateJournal(current.slug, saved.slug);
  }

  return { ok: true, slug: saved.slug, status: saved.status, published_at: saved.published_at };
}

async function maybeSnapshot(pageId: string, title: string, content: Json, force = false) {
  const { supabase } = await requireOwner();

  if (!force) {
    const { data: last } = await supabase
      .from("page_versions")
      .select("created_at")
      .eq("page_id", pageId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (last && Date.now() - new Date(last.created_at).getTime() < VERSION_INTERVAL_MS) return;
  }

  await supabase.from("page_versions").insert({ page_id: pageId, title, content });

  // Mantém só as N versões mais recentes.
  const { data: old } = await supabase
    .from("page_versions")
    .select("id")
    .eq("page_id", pageId)
    .order("created_at", { ascending: false })
    .range(MAX_VERSIONS, MAX_VERSIONS + 100);
  if (old?.length) await supabase.from("page_versions").delete().in("id", old.map((v) => v.id));
}

export async function deletePage(id: string) {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("pages").select("slug, status").eq("id", id).single();
  const { error } = await supabase.from("pages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  // Subpáginas publicadas também saem do ar (cascade): revalida tudo.
  revalidateJournal(data?.status === "published" ? data.slug : null);
}

/** Move a página para `parentId` na posição `index` entre os irmãos. */
export async function movePage(id: string, parentId: string | null, index: number) {
  const { supabase } = await requireOwner();

  // Impede mover uma página para dentro dela mesma ou de uma descendente.
  let cursor = parentId;
  while (cursor) {
    if (cursor === id) throw new Error("Não é possível mover uma página para dentro dela mesma.");
    const { data } = await supabase.from("pages").select("parent_id").eq("id", cursor).single();
    cursor = data?.parent_id ?? null;
  }

  const query = supabase.from("pages").select("id").neq("id", id).order("position");
  const { data: siblings } = await (parentId ? query.eq("parent_id", parentId) : query.is("parent_id", null));

  const ordered = (siblings ?? []).map((s) => s.id);
  ordered.splice(Math.max(0, Math.min(index, ordered.length)), 0, id);

  await Promise.all(
    ordered.map((pageId, position) =>
      supabase
        .from("pages")
        .update(pageId === id ? { parent_id: parentId, position } : { position })
        .eq("id", pageId),
    ),
  );
}

// ---------------------------------------------------------------- tags

export async function setPageTags(pageId: string, names: string[]) {
  const { supabase } = await requireOwner();

  const clean = [...new Map(names.map((n) => n.trim()).filter(Boolean).map((n) => [slugify(n), n])).entries()]
    .filter(([slug]) => slug)
    .map(([slug, name]) => ({ slug, name }));

  let tagIds: string[] = [];
  if (clean.length) {
    const { data: existing } = await supabase.from("tags").select("id, slug").in("slug", clean.map((t) => t.slug));
    const missing = clean.filter((t) => !existing?.some((e) => e.slug === t.slug));
    const { data: created } = missing.length
      ? await supabase.from("tags").insert(missing).select("id, slug")
      : { data: [] };
    tagIds = [...(existing ?? []), ...(created ?? [])].map((t) => t.id);
  }

  await supabase.from("page_tags").delete().eq("page_id", pageId);
  if (tagIds.length) await supabase.from("page_tags").insert(tagIds.map((tag_id) => ({ page_id: pageId, tag_id })));

  const { data: page } = await supabase.from("pages").select("slug, status").eq("id", pageId).single();
  if (page?.status === "published") revalidateJournal(page.slug);
}

// ---------------------------------------------------------------- versões

export async function listVersions(pageId: string) {
  const { supabase } = await requireOwner();
  const { data } = await supabase
    .from("page_versions")
    .select("id, title, created_at")
    .eq("page_id", pageId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function saveVersionNow(pageId: string) {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("pages").select("title, content").eq("id", pageId).single();
  if (data) await maybeSnapshot(pageId, data.title, data.content, true);
}

/** Restaura uma versão. O estado atual vira uma versão antes, para poder desfazer. */
export async function restoreVersion(versionId: string) {
  const { supabase } = await requireOwner();
  const { data: version } = await supabase.from("page_versions").select("*").eq("id", versionId).single();
  if (!version) throw new Error("Versão não encontrada.");

  await saveVersionNow(version.page_id);
  const result = await savePage(version.page_id, { content: version.content });
  if (!result.ok) throw new Error(result.error);
  return version.content;
}

// ---------------------------------------------------------------- busca (Cmd+K)

export async function searchPages(q: string) {
  const { supabase } = await requireOwner();
  const term = q.trim();
  if (term.length < 2) return [];

  const { data } = await supabase
    .from("pages")
    .select("id, title, icon, type, plain_text")
    .textSearch("fts", term, { type: "websearch", config: "pt" })
    .limit(10);

  return (data ?? []).map(({ plain_text, ...p }) => {
    const i = plain_text.toLowerCase().indexOf(term.toLowerCase());
    const snippet = i >= 0 ? plain_text.slice(Math.max(0, i - 40), i + 80) : plain_text.slice(0, 100);
    return { ...p, snippet: snippet.replace(/\s+/g, " ") };
  });
}
