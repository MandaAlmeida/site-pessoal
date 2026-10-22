"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Briefcase, ExternalLink, FilePlus2, FileText, Map, NotebookPen, UserRound } from "lucide-react";
import { createPage, searchPages } from "@/app/admin/actions";
import type { PageType } from "@/lib/supabase/database.types";
import { PAGE_TYPE_LABEL } from "@/lib/utils";
import { useAdmin } from "./admin-context";

type ContentHit = Awaited<ReturnType<typeof searchPages>>[number];

const itemClass =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-fg-muted data-[selected=true]:bg-bg-muted data-[selected=true]:text-fg";
const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-muted";

/** Busca global (Ctrl/Cmd + K) entre páginas, conteúdo e ações. */
export function CommandMenu() {
  const router = useRouter();
  const { nodes, ancestorsOf, addNode, searchOpen: open, setSearchOpen: setOpen } = useAdmin();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<ContentHit[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  // Busca no conteúdo (full-text no Postgres), com debounce.
  useEffect(() => {
    if (query.trim().length < 2) return;
    const t = setTimeout(() => searchPages(query).then(setHits), 200);
    return () => clearTimeout(t);
  }, [query]);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    setHits([]);
    router.push(href);
  }

  async function create(type: PageType) {
    const node = await createPage(null, type);
    addNode(node);
    go(`/admin/pages/${node.id}`);
  }

  const titleIds = new Set(nodes.map((n) => n.id));
  const showHits = query.trim().length >= 2;

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setHits([]);
      }}
      label="Busca global"
      overlayClassName="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-2xl"
    >
      <Command.Input
        value={query}
        onValueChange={setQuery}
        placeholder="Buscar páginas, conteúdo ou ações…"
        className="h-14 w-full border-b border-border bg-transparent px-5 text-base outline-none placeholder:text-fg-muted"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-8 text-center text-sm text-fg-muted">Nada encontrado.</Command.Empty>

        <Command.Group heading="Páginas" className={groupClass}>
          {nodes.map((node) => {
            const path = ancestorsOf(node.id).map((a) => a.title || "Sem título").join(" / ");
            return (
              <Command.Item
                key={node.id}
                value={`${node.title} ${node.id}`}
                keywords={[path, PAGE_TYPE_LABEL[node.type]]}
                onSelect={() => go(`/admin/pages/${node.id}`)}
                className={itemClass}
              >
                <span className="w-5 text-center">{node.icon ?? <FileText className="inline size-4" />}</span>
                <span className="truncate text-fg">{node.title || "Sem título"}</span>
                {path && <span className="truncate text-xs">{path}</span>}
                <span className="ml-auto shrink-0 text-xs">{PAGE_TYPE_LABEL[node.type]}</span>
              </Command.Item>
            );
          })}
        </Command.Group>

        {showHits && hits.length > 0 && (
          <Command.Group heading="No conteúdo" className={groupClass}>
            {hits.map((hit) => (
              <Command.Item
                key={`hit-${hit.id}`}
                value={`hit ${hit.id} ${query}`}
                keywords={[query]}
                onSelect={() => go(`/admin/pages/${hit.id}`)}
                className={itemClass}
              >
                <span className="w-5 text-center">{hit.icon ?? <FileText className="inline size-4" />}</span>
                <span className="min-w-0">
                  <span className="block truncate text-fg">{hit.title || "Sem título"}</span>
                  {hit.snippet && <span className="block truncate text-xs">…{hit.snippet}…</span>}
                </span>
                {!titleIds.has(hit.id) && <span className="ml-auto text-xs">removida</span>}
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="Ações" className={groupClass}>
          <Command.Item onSelect={() => create("article")} className={itemClass}>
            <NotebookPen className="size-4" /> Novo artigo
          </Command.Item>
          <Command.Item onSelect={() => create("summary")} className={itemClass}>
            <FilePlus2 className="size-4" /> Novo resumo
          </Command.Item>
          <Command.Item onSelect={() => create("note")} className={itemClass}>
            <FileText className="size-4" /> Nova nota privada
          </Command.Item>
          <Command.Item onSelect={() => go("/admin/profile")} className={itemClass}>
            <UserRound className="size-4" /> Editar perfil
          </Command.Item>
          <Command.Item onSelect={() => go("/admin/experiences")} className={itemClass}>
            <Briefcase className="size-4" /> Editar experiências
          </Command.Item>
          <Command.Item onSelect={() => go("/admin/roadmap")} className={itemClass}>
            <Map className="size-4" /> Editar roadmap
          </Command.Item>
          <Command.Item
            onSelect={() => {
              setOpen(false);
              window.open("/", "_blank");
            }}
            className={itemClass}
          >
            <ExternalLink className="size-4" /> Abrir site público
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
