"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ListChecks, Plus, Trash2 } from "lucide-react";
import { deleteRoadmapItem, reorderRoadmap, saveRoadmapItem } from "@/app/admin/settings-actions";
import { ghostButtonClass, inputClass, textareaClass } from "@/components/admin/form";
import type { RoadmapItem, RoadmapStatus, RoadmapSubtopic } from "@/lib/supabase/database.types";
import { cn, ROADMAP_STATUS_LABEL } from "@/lib/utils";

type Draft = Omit<RoadmapItem, "id" | "created_at" | "updated_at"> & { id?: string; _key: string; _subtopicsText: string };

/** Uma linha por subtópico; mantém o "estudado" dos que já existiam com o mesmo nome. */
function parseSubtopics(text: string, previous: RoadmapSubtopic[]): RoadmapSubtopic[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((title) => ({ title, done: previous.find((s) => s.title === title)?.done ?? false }));
}

export function RoadmapEditor({ initial }: { initial: RoadmapItem[] }) {
  const [items, setItems] = useState<Draft[]>(
    initial.map((i) => {
      const subtopics = Array.isArray(i.subtopics) ? i.subtopics : [];
      return { ...i, subtopics, _key: i.id, _subtopicsText: subtopics.map((s) => s.title).join("\n") };
    }),
  );
  const [openSubtopics, setOpenSubtopics] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [, start] = useTransition();

  function patch(key: string, change: Partial<Draft>) {
    setItems((list) => list.map((i) => (i._key === key ? { ...i, ...change } : i)));
  }

  /** Salva ao sair do campo (blur) ou ao trocar o status. */
  function persist(item: Draft) {
    if (!item.title.trim()) return;
    setSaving(item._key);
    start(async () => {
      const { _key, _subtopicsText, ...data } = item;
      data.subtopics = parseSubtopics(_subtopicsText, item.subtopics);
      const result = await saveRoadmapItem(data);
      setSaving(null);
      if (result.ok) patch(_key, { id: result.data.id, subtopics: result.data.subtopics });
      else alert(result.error);
    });
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    setItems(next.map((i, position) => ({ ...i, position })));
    start(() => reorderRoadmap(next.map((i) => i.id).filter((id): id is string => Boolean(id))));
  }

  function remove(item: Draft) {
    setItems((list) => list.filter((i) => i._key !== item._key));
    if (item.id) start(async () => void (await deleteRoadmapItem(item.id!)));
  }

  return (
    <div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={item._key} className="rounded-xl border border-border bg-bg-elevated p-2">
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <input
                className={cn(inputClass, "w-12 shrink-0 px-0 text-center")}
                value={item.emoji ?? ""}
                placeholder="📘"
                maxLength={4}
                onChange={(e) => patch(item._key, { emoji: e.target.value || null })}
                onBlur={() => persist(item)}
                aria-label="Emoji"
              />
              <input
                className={cn(inputClass, "min-w-40 flex-[2]")}
                value={item.title}
                placeholder="Tópico"
                onChange={(e) => patch(item._key, { title: e.target.value })}
                onBlur={() => persist(item)}
              />
              <input
                className={cn(inputClass, "min-w-28 flex-1")}
                value={item.category ?? ""}
                placeholder="Categoria"
                onChange={(e) => patch(item._key, { category: e.target.value || null })}
                onBlur={() => persist(item)}
              />
              <input
                className={cn(inputClass, "min-w-40 flex-[2]")}
                value={item.description ?? ""}
                placeholder="Descrição curta"
                onChange={(e) => patch(item._key, { description: e.target.value || null })}
                onBlur={() => persist(item)}
              />
              <select
                className={cn(inputClass, "w-32 shrink-0")}
                value={item.status}
                onChange={(e) => {
                  const next = { ...item, status: e.target.value as RoadmapStatus };
                  patch(item._key, next);
                  persist(next);
                }}
              >
                {(Object.keys(ROADMAP_STATUS_LABEL) as RoadmapStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {ROADMAP_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => setOpenSubtopics(openSubtopics === item._key ? null : item._key)}
                  className={cn("flex items-center gap-1 rounded p-1.5 text-xs text-fg-muted hover:bg-bg-muted", openSubtopics === item._key && "bg-bg-muted text-fg")}
                  aria-label="Subtópicos"
                  title="Subtópicos"
                >
                  <ListChecks className="size-4" />
                  {item.subtopics.length > 0 && <span className="tabular-nums">{item.subtopics.length}</span>}
                </button>
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 text-fg-muted hover:bg-bg-muted disabled:opacity-30" aria-label="Subir">
                  <ArrowUp className="size-4" />
                </button>
                <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 text-fg-muted hover:bg-bg-muted disabled:opacity-30" aria-label="Descer">
                  <ArrowDown className="size-4" />
                </button>
                <button type="button" onClick={() => remove(item)} className="rounded p-1.5 text-fg-muted hover:bg-red-500/10 hover:text-red-600" aria-label="Excluir">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            {openSubtopics === item._key && (
              <div className="mt-2 px-1 pb-1">
                <textarea
                  className={textareaClass}
                  rows={Math.max(4, item._subtopicsText.split("\n").length + 1)}
                  value={item._subtopicsText}
                  placeholder={"Um subtópico por linha, por exemplo:\nFlexbox\nGrid\nResponsividade"}
                  onChange={(e) => patch(item._key, { _subtopicsText: e.target.value })}
                  onBlur={() => persist(item)}
                  aria-label="Subtópicos"
                />
                <p className="mt-1 text-xs text-fg-muted">
                  Um subtópico por linha. Marque o que já estudou direto no roadmap do site (logada).
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            setItems((l) => [
              ...l,
              {
                _key: crypto.randomUUID(),
                _subtopicsText: "",
                title: "",
                description: null,
                category: null,
                emoji: null,
                status: "next",
                position: l.length,
                subtopics: [],
              },
            ])
          }
          className={ghostButtonClass}
        >
          <Plus className="size-4" /> Novo tópico
        </button>
        <span className="text-xs text-fg-muted">{saving ? "Salvando…" : "As alterações são salvas ao sair do campo."}</span>
      </div>
    </div>
  );
}
