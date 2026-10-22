"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { deleteExperience, reorderExperiences, saveExperience } from "@/app/admin/settings-actions";
import { buttonClass, Field, ghostButtonClass, ImageUpload, inputClass, textareaClass } from "@/components/admin/form";
import type { Experience } from "@/lib/supabase/database.types";
import { cn, formatPeriod } from "@/lib/utils";

type Draft = Omit<Experience, "id" | "created_at" | "updated_at"> & { id?: string };

const empty = (position: number): Draft => ({
  company: "",
  role: "",
  location: null,
  company_url: null,
  logo_url: null,
  brand_color: null,
  start_date: new Date().toISOString().slice(0, 8) + "01",
  end_date: null,
  description: null,
  achievements: [],
  photos: [],
  position,
});

// <input type="month"> usa "YYYY-MM"; o banco guarda uma data.
const toMonth = (date: string | null) => (date ? date.slice(0, 7) : "");
const fromMonth = (month: string) => (month ? `${month}-01` : null);

export function ExperiencesEditor({ initial }: { initial: Experience[] }) {
  const [items, setItems] = useState<Draft[]>(initial);
  const [openKey, setOpenKey] = useState<string | number | null>(null);
  const [, start] = useTransition();

  function move(index: number, dir: -1 | 1) {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    setItems(next);
    const ids = next.map((i) => i.id).filter((id): id is string => Boolean(id));
    start(() => reorderExperiences(ids));
  }

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const key = item.id ?? `new-${i}`;
        return (
          <ExperienceCard
            key={key}
            item={item}
            open={openKey === key}
            onToggle={() => setOpenKey(openKey === key ? null : key)}
            onSaved={(saved) => setItems((list) => list.map((x, j) => (j === i ? saved : x)))}
            onDeleted={() => setItems((list) => list.filter((_, j) => j !== i))}
            onMoveUp={i > 0 ? () => move(i, -1) : undefined}
            onMoveDown={i < items.length - 1 ? () => move(i, 1) : undefined}
          />
        );
      })}
      <button
        type="button"
        onClick={() => {
          setItems((l) => [...l, empty(l.length)]);
          setOpenKey(`new-${items.length}`);
        }}
        className={ghostButtonClass}
      >
        <Plus className="size-4" /> Nova experiência
      </button>
    </div>
  );
}

function ExperienceCard({
  item,
  open,
  onToggle,
  onSaved,
  onDeleted,
  onMoveUp,
  onMoveDown,
}: {
  item: Draft;
  open: boolean;
  onToggle: () => void;
  onSaved: (item: Draft) => void;
  onDeleted: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const [achievements, setAchievements] = useState(item.achievements.join("\n"));
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function save() {
    start(async () => {
      const result = await saveExperience({
        ...draft,
        achievements: achievements.split("\n").map((a) => a.trim()).filter(Boolean),
      });
      if (result.ok) {
        onSaved(result.data);
        setDraft(result.data);
        setMessage("Salvo ✅");
      } else setMessage(`Erro: ${result.error}`);
    });
  }

  function remove() {
    if (!confirm(`Excluir a experiência em “${draft.company || "nova empresa"}”?`)) return;
    if (!draft.id) return onDeleted();
    start(async () => {
      const result = await deleteExperience(draft.id!);
      if (result.ok) onDeleted();
      else setMessage(`Erro: ${result.error}`);
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-elevated">
      <div className="flex items-center gap-3 p-3">
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {draft.logo_url ? <img src={draft.logo_url} alt="" className="size-full object-contain" /> : "🏢"}
        </div>
        <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left">
          <p className="truncate font-medium">{draft.company || "Nova experiência"}</p>
          <p className="truncate text-sm text-fg-muted">
            {draft.role || "Cargo"} · {formatPeriod(draft.start_date, draft.end_date)}
          </p>
        </button>
        <div className="flex shrink-0 items-center">
          <button type="button" disabled={!onMoveUp} onClick={onMoveUp} className="rounded p-1.5 text-fg-muted hover:bg-bg-muted disabled:opacity-30" aria-label="Subir">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" disabled={!onMoveDown} onClick={onMoveDown} className="rounded p-1.5 text-fg-muted hover:bg-bg-muted disabled:opacity-30" aria-label="Descer">
            <ArrowDown className="size-4" />
          </button>
          <button type="button" onClick={onToggle} className="rounded p-1.5 text-fg-muted hover:bg-bg-muted" aria-label="Editar">
            <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-border p-4">
          <div className="grid gap-4 sm:grid-cols-[96px_1fr_1fr]">
            <div className="space-y-4">
              <Field label="Logo">
                <ImageUpload value={draft.logo_url} onChange={(url) => set("logo_url", url)} folder="logos" className="aspect-square" label="Logo" />
              </Field>
              <Field label="Cor">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="color"
                    className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-border bg-transparent"
                    value={draft.brand_color ?? "#9c4a2c"}
                    onChange={(e) => set("brand_color", e.target.value)}
                    aria-label="Cor da marca"
                    title="Cor da marca (nome da empresa no site)"
                  />
                  {draft.brand_color && (
                    <button type="button" onClick={() => set("brand_color", null)} className="text-xs text-fg-muted hover:text-fg">
                      padrão
                    </button>
                  )}
                </div>
              </Field>
            </div>
            <div className="space-y-4">
              <Field label="Empresa">
                <input className={inputClass} value={draft.company} onChange={(e) => set("company", e.target.value)} />
              </Field>
              <Field label="Site da empresa">
                <input className={inputClass} value={draft.company_url ?? ""} onChange={(e) => set("company_url", e.target.value || null)} placeholder="https://" />
              </Field>
            </div>
            <div className="space-y-4">
              <Field label="Cargo">
                <input className={inputClass} value={draft.role} onChange={(e) => set("role", e.target.value)} />
              </Field>
              <Field label="Local">
                <input className={inputClass} value={draft.location ?? ""} onChange={(e) => set("location", e.target.value || null)} placeholder="Remoto" />
              </Field>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Início">
              <input type="month" className={inputClass} value={toMonth(draft.start_date)} onChange={(e) => set("start_date", fromMonth(e.target.value) ?? draft.start_date)} />
            </Field>
            <Field label="Fim">
              <div className="flex items-center gap-3">
                <input
                  type="month"
                  className={inputClass}
                  disabled={!draft.end_date}
                  value={toMonth(draft.end_date)}
                  onChange={(e) => set("end_date", fromMonth(e.target.value))}
                />
                <label className="flex shrink-0 items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={!draft.end_date}
                    onChange={(e) => set("end_date", e.target.checked ? null : draft.start_date)}
                  />
                  Atual
                </label>
              </div>
            </Field>
          </div>

          <Field label="Descrição (opcional)">
            <textarea className={textareaClass} rows={2} value={draft.description ?? ""} onChange={(e) => set("description", e.target.value || null)} />
          </Field>

          <Field label="Conquistas" hint="Uma por linha. Viram bullets na timeline.">
            <textarea className={textareaClass} rows={4} value={achievements} onChange={(e) => setAchievements(e.target.value)} />
          </Field>

          <div>
            <p className="mb-1.5 text-sm font-medium">Galeria de fotos (opcional)</p>
            <div className="flex flex-wrap gap-2">
              {draft.photos.map((src, j) => (
                <ImageUpload
                  key={src}
                  value={src}
                  onChange={(url) => set("photos", url ? draft.photos.map((p, k) => (k === j ? url : p)) : draft.photos.filter((_, k) => k !== j))}
                  folder="experiences"
                  className="aspect-[4/3] w-32"
                />
              ))}
              <ImageUpload value={null} onChange={(url) => url && set("photos", [...draft.photos, url])} folder="experiences" className="aspect-[4/3] w-32" label="Adicionar foto" />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={save} disabled={pending || !draft.company || !draft.role} className={buttonClass}>
              {pending ? "Salvando…" : "Salvar"}
            </button>
            <button type="button" onClick={remove} disabled={pending} className={cn(ghostButtonClass, "text-red-600 dark:text-red-400")}>
              <Trash2 className="size-4" /> Excluir
            </button>
            {message && <span className="text-sm text-fg-muted">{message}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
