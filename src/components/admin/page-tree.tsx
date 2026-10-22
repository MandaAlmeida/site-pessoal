"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, FileText, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { createPage, deletePage, movePage, savePage, type TreeNode } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";

type DropZone = "before" | "inside" | "after";
type DropTarget = { id: string; zone: DropZone } | null;

const EXPANDED_KEY = "admin:expanded";

function useExpanded() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(EXPANDED_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage após a hidratação
      if (saved) setExpanded(new Set(JSON.parse(saved)));
    } catch {
      // localStorage indisponível
    }
  }, []);

  const toggle = (id: string, open?: boolean) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (open ?? !next.has(id)) next.add(id);
      else next.delete(id);
      try {
        localStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });

  return { expanded, toggle };
}

export function PageTree() {
  const { childrenOf, isDescendant, moveNode, addNode } = useAdmin();
  const router = useRouter();
  const { expanded, toggle } = useExpanded();
  const [dragId, setDragId] = useState<string | null>(null);
  const [target, setTarget] = useState<DropTarget>(null);

  const roots = childrenOf(null);

  async function handleDrop(node: TreeNode | null, zone: DropZone) {
    const id = dragId;
    setDragId(null);
    setTarget(null);
    if (!id || (node && (node.id === id || isDescendant(node.id, id)))) return;

    let parentId: string | null;
    let index: number;
    if (!node) {
      parentId = null;
      index = roots.length;
    } else if (zone === "inside") {
      parentId = node.id;
      index = childrenOf(node.id).filter((n) => n.id !== id).length;
      toggle(node.id, true);
    } else {
      parentId = node.parent_id;
      const siblings = childrenOf(parentId).filter((n) => n.id !== id);
      index = siblings.findIndex((n) => n.id === node.id) + (zone === "after" ? 1 : 0);
    }

    moveNode(id, parentId, index);
    try {
      await movePage(id, parentId, index);
    } catch (e) {
      alert((e as Error).message);
      router.refresh();
    }
  }

  async function handleCreate(parentId: string | null) {
    const node = await createPage(parentId);
    addNode(node);
    if (parentId) toggle(parentId, true);
    router.push(`/admin/pages/${node.id}`);
  }

  return (
    <div>
      <div className="group mb-1 flex items-center justify-between px-2">
        <span className="text-xs font-medium text-fg-muted">Páginas</span>
        <button
          type="button"
          onClick={() => handleCreate(null)}
          className="rounded p-0.5 text-fg-muted opacity-0 transition group-hover:opacity-100 hover:bg-bg-muted hover:text-fg"
          aria-label="Nova página"
          title="Nova página"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <ul role="tree" aria-label="Páginas">
        {roots.map((node) => (
          <TreeItem
            key={node.id}
            node={node}
            depth={0}
            expanded={expanded}
            toggle={toggle}
            dragId={dragId}
            setDragId={setDragId}
            target={target}
            setTarget={setTarget}
            onDrop={handleDrop}
            onCreate={handleCreate}
          />
        ))}
      </ul>

      {/* Área para soltar na raiz */}
      <div
        onDragOver={(e) => {
          if (!dragId) return;
          e.preventDefault();
          setTarget(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          handleDrop(null, "after");
        }}
        className={cn("min-h-8 rounded-md", dragId && "border border-dashed border-border")}
      >
        {!roots.length && (
          <button
            type="button"
            onClick={() => handleCreate(null)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg-muted hover:bg-bg-muted"
          >
            <Plus className="size-4" /> Criar primeira página
          </button>
        )}
      </div>
    </div>
  );
}

type ItemProps = {
  node: TreeNode;
  depth: number;
  expanded: Set<string>;
  toggle: (id: string, open?: boolean) => void;
  dragId: string | null;
  setDragId: (id: string | null) => void;
  target: DropTarget;
  setTarget: (t: DropTarget) => void;
  onDrop: (node: TreeNode, zone: DropZone) => void;
  onCreate: (parentId: string) => void;
};

function TreeItem(props: ItemProps) {
  const { node, depth, expanded, toggle, dragId, setDragId, target, setTarget, onDrop, onCreate } = props;
  const { childrenOf, updateNode, removeNode } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const kids = childrenOf(node.id);
  const isOpen = expanded.has(node.id);
  const active = pathname === `/admin/pages/${node.id}`;
  const dropHere = target?.id === node.id ? target.zone : null;

  useEffect(() => {
    if (renaming) inputRef.current?.select();
  }, [renaming]);

  async function rename(title: string) {
    setRenaming(false);
    if (title === node.title) return;
    updateNode(node.id, { title });
    await savePage(node.id, { title });
  }

  async function remove() {
    setMenuOpen(false);
    const label = node.title || "Sem título";
    if (!confirm(`Excluir “${label}”${kids.length ? " e todas as subpáginas" : ""}? Isso não pode ser desfeito.`)) return;
    await deletePage(node.id);
    removeNode(node.id);
    if (active) router.push("/admin/pages");
  }

  return (
    <li role="treeitem" aria-expanded={kids.length ? isOpen : undefined} aria-selected={active}>
      <div
        draggable={!renaming}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", node.id);
          setDragId(node.id);
        }}
        onDragEnd={() => {
          setDragId(null);
          setTarget(null);
        }}
        onDragOver={(e) => {
          if (!dragId || dragId === node.id) return;
          e.preventDefault();
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          const y = (e.clientY - rect.top) / rect.height;
          const zone: DropZone = y < 0.25 ? "before" : y > 0.75 ? "after" : "inside";
          if (target?.id !== node.id || target.zone !== zone) setTarget({ id: node.id, zone });
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (dropHere) onDrop(node, dropHere);
        }}
        className={cn(
          "group relative flex h-8 items-center gap-1 rounded-md pr-1 text-sm transition-colors",
          active ? "bg-bg-muted font-medium text-fg" : "text-fg-muted hover:bg-bg-muted/70 hover:text-fg",
          dragId === node.id && "opacity-40",
          dropHere === "inside" && "bg-accent-soft ring-1 ring-accent",
        )}
        style={{ paddingLeft: `${depth * 14 + 4}px` }}
      >
        {dropHere === "before" && <span className="absolute inset-x-1 top-0 h-0.5 rounded bg-accent" />}
        {dropHere === "after" && <span className="absolute inset-x-1 bottom-0 h-0.5 rounded bg-accent" />}

        <button
          type="button"
          onClick={() => toggle(node.id)}
          className={cn("flex size-5 shrink-0 items-center justify-center rounded hover:bg-border/60", !kids.length && "opacity-0 group-hover:opacity-60")}
          aria-label={isOpen ? "Recolher" : "Expandir"}
        >
          <ChevronRight className={cn("size-3.5 transition-transform", isOpen && "rotate-90")} />
        </button>

        <span className="flex size-5 shrink-0 items-center justify-center">
          {node.icon ? <span className="text-[15px] leading-none">{node.icon}</span> : <FileText className="size-4" />}
        </span>

        {renaming ? (
          <input
            ref={inputRef}
            defaultValue={node.title}
            onBlur={(e) => rename(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") rename(e.currentTarget.value);
              if (e.key === "Escape") setRenaming(false);
            }}
            className="h-6 min-w-0 flex-1 rounded border border-accent bg-bg-elevated px-1 text-sm text-fg outline-none"
          />
        ) : (
          <Link href={`/admin/pages/${node.id}`} className="min-w-0 flex-1 truncate py-1" draggable={false}>
            {node.title || <span className="italic opacity-70">Sem título</span>}
          </Link>
        )}

        {node.status === "published" && node.type !== "note" && (
          <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" title="Publicado" />
        )}

        <div className="relative flex shrink-0 items-center opacity-0 group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded p-0.5 hover:bg-border/60"
            aria-label="Mais opções"
          >
            <MoreHorizontal className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onCreate(node.id)}
            className="rounded p-0.5 hover:bg-border/60"
            aria-label="Criar subpágina"
            title="Criar subpágina"
          >
            <Plus className="size-4" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute top-6 right-0 z-50 w-40 rounded-lg border border-border bg-bg-elevated p-1 text-sm text-fg shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setRenaming(true);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1.5 hover:bg-bg-muted"
                >
                  <Pencil className="size-3.5" /> Renomear
                </button>
                <button
                  type="button"
                  onClick={remove}
                  className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="size-3.5" /> Excluir
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {isOpen && (
        <ul role="group">
          {kids.map((child) => (
            <TreeItem key={child.id} {...props} node={child} depth={depth + 1} />
          ))}
          {!kids.length && (
            <li className="py-1 text-xs text-fg-muted/70" style={{ paddingLeft: `${(depth + 1) * 14 + 30}px` }}>
              Sem subpáginas
            </li>
          )}
        </ul>
      )}
    </li>
  );
}
