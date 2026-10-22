"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { ExternalLink, History, ImagePlus, Loader2, SlidersHorizontal, Smile, Trash2 } from "lucide-react";
import { setPageTags } from "@/app/admin/actions";
import { useAdmin } from "@/components/admin/admin-context";
import { useInModal } from "@/components/site/edit-modal";
import type { Json, Page, PageStatus, PageType } from "@/lib/supabase/database.types";
import { uploadMedia } from "@/lib/upload";
import { cn, slugify } from "@/lib/utils";
import { EmojiPicker } from "./emoji-picker";
import { SaveIndicator } from "./save-indicator";
import { TagInput } from "./tag-input";
import { useAutosave } from "./use-autosave";
import { VersionsPanel } from "./versions-panel";

// O BlockNote depende do DOM: carrega só no navegador.
const BlockEditor = dynamic(() => import("./block-editor"), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-12">
      <Loader2 className="size-5 animate-spin text-fg-muted" />
    </div>
  ),
});

type Meta = Pick<Page, "title" | "icon" | "cover_url" | "type" | "status" | "slug" | "subtitle" | "published_at">;

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function PageEditor({ page, tags: initialTags, allTags }: { page: Page; tags: string[]; allTags: string[] }) {
  const { ancestorsOf, childrenOf, updateNode } = useAdmin();
  const inModal = useInModal();
  const [meta, setMeta] = useState<Meta>({
    title: page.title,
    icon: page.icon,
    cover_url: page.cover_url,
    type: page.type,
    status: page.status,
    slug: page.slug,
    subtitle: page.subtitle,
    published_at: page.published_at,
  });
  const [tags, setTags] = useState(initialTags);
  const [content, setContent] = useState<Json>(page.content);
  const [editorKey, setEditorKey] = useState(0);
  const [showProps, setShowProps] = useState(page.type !== "note");
  const [showVersions, setShowVersions] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const coverInput = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const { state, error, queue, flush } = useAutosave(page.id, (result) => {
    // O servidor pode gerar o slug e a data ao publicar.
    setMeta((m) =>
      m.slug === result.slug && m.published_at === result.published_at
        ? m
        : { ...m, slug: result.slug, published_at: result.published_at },
    );
  });

  function change<K extends keyof Meta>(key: K, value: Meta[K], delay?: number) {
    setMeta((m) => ({ ...m, [key]: value }));
    queue({ [key]: value }, delay);
    if (key === "title" || key === "icon" || key === "type" || key === "status") updateNode(page.id, { [key]: value });
  }

  function togglePublish() {
    const next: PageStatus = meta.status === "published" ? "draft" : "published";
    if (next === "published" && !meta.slug) change("slug", slugify(meta.title) || page.id.slice(0, 8), 0);
    change("status", next, 0);
  }

  async function onCoverFile(file: File) {
    setUploadingCover(true);
    try {
      change("cover_url", await uploadMedia(file, "covers"), 0);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUploadingCover(false);
    }
  }

  const crumbs = ancestorsOf(page.id);
  const subpages = childrenOf(page.id);
  const isPublic = meta.type !== "note";

  return (
    <div className="pb-32">
      {/* Barra superior */}
      <div
        className={cn(
          "sticky top-0 z-20 flex h-12 items-center gap-3 bg-bg/90 px-4 backdrop-blur md:top-0",
          // No modal, os botões ⤢ e ✕ ficam no canto direito desta barra.
          inModal && "pr-24",
        )}
      >
        <nav className="flex min-w-0 flex-1 items-center gap-1 text-sm text-fg-muted" aria-label="Caminho">
          {crumbs.map((c) => (
            <span key={c.id} className="flex min-w-0 items-center gap-1">
              <Link href={`/admin/pages/${c.id}`} className="truncate rounded px-1 hover:bg-bg-muted hover:text-fg">
                {c.icon} {c.title || "Sem título"}
              </Link>
              <span>/</span>
            </span>
          ))}
          <span className="truncate px-1 text-fg">
            {meta.icon} {meta.title || "Sem título"}
          </span>
        </nav>

        <SaveIndicator state={state} error={error} />

        {isPublic && meta.status === "published" && meta.slug && (
          <a href={`/journal/${meta.slug}`} target="_blank" className="rounded-md p-1.5 text-fg-muted hover:bg-bg-muted" title="Ver no site">
            <ExternalLink className="size-4" />
          </a>
        )}
        <button type="button" onClick={() => setShowVersions(true)} className="rounded-md p-1.5 text-fg-muted hover:bg-bg-muted" title="Histórico de versões">
          <History className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowProps((s) => !s)}
          className={cn("rounded-md p-1.5 text-fg-muted hover:bg-bg-muted", showProps && "bg-bg-muted text-fg")}
          title="Propriedades"
        >
          <SlidersHorizontal className="size-4" />
        </button>
        {isPublic && (
          <button
            type="button"
            onClick={togglePublish}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition",
              meta.status === "published" ? "bg-bg-muted text-fg hover:bg-border" : "bg-accent text-white hover:opacity-90",
            )}
          >
            {meta.status === "published" ? "Despublicar" : "Publicar"}
          </button>
        )}
      </div>

      {/* Capa */}
      <input
        ref={coverInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onCoverFile(file);
          e.target.value = "";
        }}
      />
      {meta.cover_url ? (
        <div className="group relative h-48 w-full bg-bg-muted sm:h-64">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={meta.cover_url} alt="" className="size-full object-cover" />
          <div className="absolute right-4 bottom-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
            <button type="button" onClick={() => coverInput.current?.click()} className="rounded-md bg-bg-elevated/90 px-2.5 py-1 text-xs shadow">
              {uploadingCover ? "Enviando…" : "Trocar capa"}
            </button>
            <button type="button" onClick={() => change("cover_url", null, 0)} className="rounded-md bg-bg-elevated/90 px-2 py-1 text-xs shadow" aria-label="Remover capa">
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="h-12" />
      )}

      <div className="mx-auto max-w-3xl px-6 sm:px-14">
        {/* Ícone + ações */}
        <div className={cn("group relative", meta.cover_url && meta.icon ? "-mt-10" : "mt-6")}>
          {meta.icon && (
            <button type="button" onClick={() => setPickingIcon(true)} className="rounded-lg p-1 text-6xl leading-none hover:bg-bg-muted">
              {meta.icon}
            </button>
          )}
          <div className="flex h-8 items-center gap-1 text-sm text-fg-muted opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
            {!meta.icon && (
              <button type="button" onClick={() => setPickingIcon(true)} className="flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-bg-muted">
                <Smile className="size-4" /> Adicionar ícone
              </button>
            )}
            {!meta.cover_url && (
              <button type="button" onClick={() => coverInput.current?.click()} className="flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-bg-muted">
                <ImagePlus className="size-4" /> {uploadingCover ? "Enviando…" : "Adicionar capa"}
              </button>
            )}
          </div>
          {pickingIcon && (
            <EmojiPicker
              onClose={() => setPickingIcon(false)}
              onSelect={(emoji) => {
                setPickingIcon(false);
                change("icon", emoji, 0);
              }}
            />
          )}
        </div>

        {/* Título */}
        <textarea
          ref={titleRef}
          value={meta.title}
          rows={1}
          placeholder="Sem título"
          onChange={(e) => change("title", e.target.value.replace(/\n/g, ""))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              document.querySelector<HTMLElement>(".notion-editor [contenteditable=true]")?.focus();
            }
          }}
          className="field-sizing-content w-full resize-none bg-transparent font-display text-4xl leading-tight font-bold tracking-tight outline-none placeholder:text-fg-muted/40"
        />

        {/* Propriedades */}
        {showProps && (
          <dl className="mt-4 grid grid-cols-[120px_1fr] items-center gap-x-3 gap-y-1.5 border-b border-border pb-5 text-sm">
            <dt className="text-fg-muted">Tipo</dt>
            <dd>
              <select
                value={meta.type}
                onChange={(e) => change("type", e.target.value as PageType, 0)}
                className="h-8 rounded-md bg-transparent px-1 hover:bg-bg-muted"
              >
                <option value="article">✍️ Artigo</option>
                <option value="summary">📚 Resumo</option>
                <option value="note">🔒 Nota privada</option>
              </select>
            </dd>

            {isPublic && (
              <>
                <dt className="text-fg-muted">Status</dt>
                <dd>
                  <select
                    value={meta.status}
                    onChange={(e) => {
                      if (e.target.value !== meta.status) togglePublish();
                    }}
                    className="h-8 rounded-md bg-transparent px-1 hover:bg-bg-muted"
                  >
                    <option value="draft">Rascunho</option>
                    <option value="published">Publicado</option>
                  </select>
                </dd>

                <dt className="text-fg-muted">Slug</dt>
                <dd className="flex items-center gap-2">
                  <span className="text-fg-muted">/journal/</span>
                  <input
                    value={meta.slug ?? ""}
                    onChange={(e) => change("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") || null, 1200)}
                    placeholder={slugify(meta.title) || "meu-artigo"}
                    className="h-8 min-w-0 flex-1 rounded-md bg-transparent px-1 outline-none hover:bg-bg-muted focus:bg-bg-muted"
                  />
                  {!meta.slug && meta.title && (
                    <button type="button" onClick={() => change("slug", slugify(meta.title), 0)} className="text-xs text-accent">
                      gerar
                    </button>
                  )}
                </dd>

                <dt className="text-fg-muted">Subtítulo</dt>
                <dd>
                  <input
                    value={meta.subtitle ?? ""}
                    onChange={(e) => change("subtitle", e.target.value || null)}
                    placeholder="Uma frase que resume o texto"
                    className="h-8 w-full rounded-md bg-transparent px-1 outline-none hover:bg-bg-muted focus:bg-bg-muted"
                  />
                </dd>

                <dt className="text-fg-muted">Publicação</dt>
                <dd>
                  <input
                    type="datetime-local"
                    value={toLocalInput(meta.published_at)}
                    onChange={(e) => change("published_at", e.target.value ? new Date(e.target.value).toISOString() : null, 0)}
                    className="h-8 rounded-md bg-transparent px-1 outline-none hover:bg-bg-muted"
                  />
                </dd>

                <dt className="text-fg-muted">Tags</dt>
                <dd>
                  <TagInput
                    value={tags}
                    suggestions={allTags}
                    onChange={(next) => {
                      setTags(next);
                      void setPageTags(page.id, next);
                    }}
                  />
                </dd>
              </>
            )}
          </dl>
        )}
      </div>

      {/* Editor de blocos */}
      <div className="mx-auto mt-4 max-w-3xl sm:px-8">
        <BlockEditor
          key={editorKey}
          pageId={page.id}
          initialContent={content}
          onChange={(blocks) => queue({ content: blocks as unknown as Json }, 1000)}
        />
      </div>

      {subpages.length > 0 && (
        <div className="mx-auto mt-10 max-w-3xl px-6 sm:px-14">
          <p className="mb-2 text-xs font-medium text-fg-muted">Subpáginas</p>
          <ul className="space-y-0.5">
            {subpages.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/pages/${s.id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-bg-muted">
                  <span>{s.icon ?? "📄"}</span>
                  <span className="underline decoration-border underline-offset-4">{s.title || "Sem título"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showVersions && (
        <VersionsPanel
          pageId={page.id}
          beforeRestore={flush}
          onClose={() => setShowVersions(false)}
          onRestored={(restored) => {
            setContent(restored);
            setEditorKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
