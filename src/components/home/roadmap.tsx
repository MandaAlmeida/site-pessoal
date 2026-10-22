"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Maximize, Minimize, X } from "lucide-react";
import { setRoadmapProgress } from "@/app/admin/settings-actions";
import { useOwner } from "@/components/site/owner";
import { Reveal } from "@/components/site/reveal";
import { EmptyState } from "@/components/site/section";
import type { RoadmapItem, RoadmapStatus } from "@/lib/supabase/database.types";
import { cn, ROADMAP_STATUS_LABEL } from "@/lib/utils";

type Toggle = (item: RoadmapItem, done: boolean, subtopic?: number) => void;

/** Progresso de um item: pelos subtópicos, ou 0/1 e 1/1 quando não tem subtópicos. */
function progress(item: RoadmapItem) {
  if (!item.subtopics.length) return { done: item.status === "done" ? 1 : 0, total: 1 };
  return { done: item.subtopics.filter((s) => s.done).length, total: item.subtopics.length };
}

function sumProgress(items: RoadmapItem[]) {
  return items.map(progress).reduce((a, b) => ({ done: a.done + b.done, total: a.total + b.total }), { done: 0, total: 0 });
}

const stepLabel = (step: number) => `Passo ${String(step).padStart(2, "0")}`;

function Checkbox({
  state,
  label,
  onToggle,
}: {
  state: RoadmapStatus;
  label: string;
  onToggle?: () => void;
}) {
  const className = cn(
    "flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition",
    state === "done" && "border-node bg-node text-node-fg",
    state === "studying" && "border-marker",
    state === "next" && "border-border",
    onToggle && "cursor-pointer hover:border-marker",
  );
  const mark = (
    <>
      {state === "done" && <Check className="size-3.5" strokeWidth={3} />}
      {state === "studying" && <span className="size-2 rounded-sm bg-marker" />}
    </>
  );

  return onToggle ? (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "done"}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={className}
    >
      {mark}
    </button>
  ) : (
    <span role="img" aria-label={`${label}: ${ROADMAP_STATUS_LABEL[state]}`} className={className}>
      {mark}
    </span>
  );
}

function ItemCard({
  item,
  step,
  selected,
  onSelect,
  onToggle,
}: {
  item: RoadmapItem;
  step: number;
  selected: boolean;
  onSelect: () => void;
  onToggle?: Toggle;
}) {
  const { done, total } = progress(item);

  return (
    <div data-card className="rounded-2xl border border-border bg-bg-elevated p-1.5 shadow-[0_4px_14px_-8px_rgb(0_0_0/0.15)]">
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect())}
        aria-pressed={selected}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 transition",
          selected ? "border-node bg-bg-muted" : "border-transparent hover:bg-bg-muted/60",
        )}
      >
        <Checkbox state={item.status} label={item.title} onToggle={onToggle && (() => onToggle(item, item.status !== "done"))} />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold tracking-[0.14em] text-fg-muted uppercase">{stepLabel(step)}</span>
          <span className={cn("block text-[15px] font-semibold leading-snug", item.status === "done" && "text-fg-muted")}>
            {item.title}
          </span>
        </span>
        <span className="font-mono text-xs text-fg-muted tabular-nums">
          {done}/{total}
        </span>
        <ChevronRight className="size-4 shrink-0 text-fg" />
      </div>
    </div>
  );
}

/** Curvas que ligam cada card ao nó da fase (só no layout de 3 colunas). */
function Connectors({ container }: { container: React.RefObject<HTMLDivElement | null> }) {
  const [paths, setPaths] = useState<string[]>([]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;

    const measure = () => {
      const box = el.getBoundingClientRect();
      const node = el.querySelector<HTMLElement>("[data-node]")?.getBoundingClientRect();
      if (!node) return setPaths([]);
      const nodeX = node.left + node.width / 2;
      const nodeY = node.top + node.height / 2 - box.top;

      const next: string[] = [];
      el.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
        const r = card.getBoundingClientRect();
        const cardX = r.left + r.width / 2;
        // Empilhado (celular): card em cima/embaixo do nó, sem conector.
        if (Math.abs(cardX - nodeX) < node.width / 2) return;
        const left = cardX < nodeX;
        const x1 = (left ? r.right : r.left) - box.left;
        const y1 = r.top + Math.min(r.height / 2, 40) - box.top;
        const x2 = (left ? node.left : node.right) - box.left;
        const mid = (x1 + x2) / 2;
        next.push(`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${nodeY}, ${x2} ${nodeY}`);
      });
      setPaths(next);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.querySelectorAll("[data-card]").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [container]);

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 hidden size-full overflow-visible md:block">
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--marker)" strokeOpacity={0.55} strokeWidth={1.5} />
      ))}
    </svg>
  );
}

function Group({
  category,
  items,
  stepOf,
  selectedId,
  onSelect,
  onToggle,
}: {
  category: string;
  items: RoadmapItem[];
  stepOf: Map<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle?: Toggle;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { done, total } = sumProgress(items);
  const columns = { left: items.filter((_, i) => i % 2 === 0), right: items.filter((_, i) => i % 2 === 1) };

  return (
    <div ref={ref} className="relative grid items-start gap-3 md:grid-cols-[1fr_13rem_1fr] md:gap-x-14">
      <Connectors container={ref} />
      <div data-node className="relative z-10 self-center rounded-2xl bg-node px-5 py-4 text-node-fg shadow-lg md:order-2">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold leading-snug">{category}</span>
          <span className="font-mono text-xs opacity-70">
            {done}/{total}
          </span>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-current/20">
          <div className="h-full rounded-full bg-marker transition-all" style={{ width: `${(done / total) * 100}%` }} />
        </div>
      </div>
      {(["left", "right"] as const).map((side) => (
        <div key={side} className={cn("relative z-10 space-y-3", side === "left" ? "md:order-1" : "md:order-3")}>
          {columns[side].map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              step={stepOf.get(item.id)!}
              selected={selectedId === item.id}
              onSelect={() => onSelect(item.id)}
              onToggle={onToggle}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Painel de detalhes do item, à direita (tela cheia no celular). */
function DetailPanel({
  item,
  step,
  prev,
  next,
  onSelect,
  onClose,
  onToggle,
}: {
  item: RoadmapItem;
  step: number;
  prev?: RoadmapItem;
  next?: RoadmapItem;
  onSelect: (id: string) => void;
  onClose: () => void;
  onToggle?: Toggle;
}) {
  const { done, total } = progress(item);

  return (
    <aside
      data-panel
      aria-label={item.title}
      className="absolute inset-y-0 right-0 z-30 flex w-full flex-col border-l border-border bg-bg-elevated md:w-[min(30rem,48%)]"
    >
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8 sm:px-8">
        <div className="flex items-start justify-between gap-4 pr-12">
          <nav aria-label="Caminho" className="text-sm leading-relaxed text-fg-muted">
            Roadmap <ChevronRight className="inline size-3.5" /> {item.category?.trim() || "Outros"}{" "}
            <ChevronRight className="inline size-3.5" /> <span className="font-medium text-fg">{item.title}</span>
          </nav>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-fg-muted transition hover:bg-bg-muted hover:text-fg"
          >
            <X className="size-5" />
          </button>
        </div>

        <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-fg-muted uppercase">{stepLabel(step)}</p>
        <h3 className="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          {item.emoji && <span className="mr-2">{item.emoji}</span>}
          {item.title}
        </h3>
        {item.description && <p className="mt-4 text-lg leading-relaxed text-fg-muted">{item.description}</p>}

        <div className="mt-8 mb-3 flex items-center justify-between px-1">
          <p className="text-xs font-semibold tracking-[0.14em] text-fg-muted uppercase">Tópicos</p>
          <span className="font-mono text-sm text-fg-muted tabular-nums">
            {done}/{total}
          </span>
        </div>

        <ul className="space-y-2.5">
          {item.subtopics.length ? (
            item.subtopics.map((sub, i) => (
              <li key={`${i}-${sub.title}`} className="flex items-center gap-4 rounded-2xl border border-border px-4 py-3.5">
                <Checkbox
                  state={sub.done ? "done" : "next"}
                  label={sub.title}
                  onToggle={onToggle && (() => onToggle(item, !sub.done, i))}
                />
                <span className={cn("leading-snug", sub.done && "text-fg-muted line-through decoration-fg-muted/40")}>{sub.title}</span>
              </li>
            ))
          ) : (
            <li className="flex items-center gap-4 rounded-2xl border border-border px-4 py-3.5">
              <Checkbox state={item.status} label={item.title} onToggle={onToggle && (() => onToggle(item, item.status !== "done"))} />
              <span className="leading-snug">{item.status === "done" ? "Estudado" : "Marcar como estudado"}</span>
            </li>
          )}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-border px-6 py-5 sm:px-8">
        {prev ? (
          <button type="button" onClick={() => onSelect(prev.id)} className="min-w-0 text-left">
            <span className="flex items-center gap-1.5 text-sm text-fg-muted">
              <ArrowLeft className="size-4" /> Anterior
            </span>
            <span className="mt-1 block truncate font-semibold hover:text-accent">{prev.title}</span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button type="button" onClick={() => onSelect(next.id)} className="min-w-0 text-right">
            <span className="flex items-center justify-end gap-1.5 text-sm text-fg-muted">
              Próximo <ArrowRight className="size-4" />
            </span>
            <span className="mt-1 block truncate font-semibold hover:text-accent">{next.title}</span>
          </button>
        )}
      </div>
    </aside>
  );
}

export function Roadmap({ items: initial }: { items: RoadmapItem[] }) {
  const [items, setItems] = useState(initial);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [limited, setLimited] = useState(true);
  const [, start] = useTransition();
  // Só a dona do site (logada) pode marcar; para visitantes o roadmap é só leitura.
  const owner = useOwner();

  // Painel aberto: fecha com Esc ou clicando fora dele. Clicar em outro passo
  // troca o painel (não fecha), e o botão de tela cheia não interfere.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedId(null);
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || e.target.closest("[data-panel], [data-card], [data-keep-panel]")) return;
      setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [selectedId]);

  if (!items.length) return <EmptyState>O roadmap ainda está sendo montado 🗺️</EmptyState>;

  // Agrupa por categoria, na ordem em que aparecem.
  const groups = new Map<string, RoadmapItem[]>();
  for (const item of items) {
    const key = item.category?.trim() || "Outros";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  // Número do passo na trilha inteira (segue a ordem do roadmap, não do grupo).
  const stepOf = new Map(items.map((item, i) => [item.id, i + 1]));
  const totals = sumProgress(items);
  const selectedIndex = items.findIndex((i) => i.id === selectedId);
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const toggle: Toggle = (item, done, subtopic) => {
    const before = items;
    // Atualização otimista; o servidor recalcula o status e devolve o item salvo.
    const subtopics =
      subtopic === undefined
        ? item.subtopics.map((s) => ({ ...s, done }))
        : item.subtopics.map((s, i) => (i === subtopic ? { ...s, done } : s));
    setItems((list) =>
      list.map((i) => (i.id === item.id ? { ...i, subtopics, status: subtopic === undefined ? (done ? "done" : "next") : i.status } : i)),
    );

    start(async () => {
      const result = await setRoadmapProgress(item.id, done, subtopic);
      if (result.ok) setItems((list) => list.map((i) => (i.id === item.id ? result.data : i)));
      else {
        setItems(before);
        alert(`Não foi possível salvar: ${result.error}`);
      }
    });
  };
  const onToggle = owner ? toggle : undefined;

  return (
    <Reveal
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border bg-bg-elevated font-sans tracking-normal shadow-[0_10px_40px_-24px_rgb(0_0_0/0.25)]",
        selected && "min-h-160",
      )}
    >
      <button
        type="button"
        data-keep-panel
        onClick={() => setLimited((v) => !v)}
        aria-label={limited ? "Ver roadmap completo" : "Reduzir roadmap"}
        title={limited ? "Ver roadmap completo" : "Reduzir roadmap"}
        className="absolute top-4 right-4 z-40 flex size-11 items-center justify-center rounded-full border border-border bg-bg-elevated text-fg-muted shadow-sm transition hover:text-fg"
      >
        {limited ? <Maximize className="size-4" /> : <Minimize className="size-4" />}
      </button>

      <div className={cn("overflow-y-auto", limited && "max-h-160")}>
        <div className="px-4 pt-8 pb-6 text-center sm:px-8">
          <p className="text-sm text-fg-muted">
            {totals.done} de {totals.total} tópicos estudados
          </p>
          <div className="mx-auto mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-bg-muted">
            <div className="h-full rounded-full bg-marker transition-all" style={{ width: `${(totals.done / totals.total) * 100}%` }} />
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {owner ? "Clique num passo para ver os tópicos e marcar o que já estudou." : "Clique num passo para ver os tópicos."}
          </p>
        </div>

        <div className="relative space-y-14 px-4 pt-2 pb-12 sm:px-8">
          {/* Eixo vertical que liga os nós */}
          <span aria-hidden className="absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-marker/40 md:block" />
          {[...groups].map(([category, group]) => (
            <Group
              key={category}
              category={category}
              items={group}
              stepOf={stepOf}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onToggle={onToggle}
            />
          ))}
        </div>
      </div>

      {selected && (
        <DetailPanel
          item={selected}
          step={selectedIndex + 1}
          prev={items[selectedIndex - 1]}
          next={items[selectedIndex + 1]}
          onSelect={setSelectedId}
          onClose={() => setSelectedId(null)}
          onToggle={onToggle}
        />
      )}
    </Reveal>
  );
}
