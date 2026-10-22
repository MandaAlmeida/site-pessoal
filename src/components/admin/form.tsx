"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadMedia } from "@/lib/upload";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-10 w-full rounded-lg border border-border bg-bg-elevated px-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-ring";
export const textareaClass =
  "w-full rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm leading-relaxed outline-none transition focus:border-accent focus:ring-4 focus:ring-ring";
export const buttonClass =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-fg px-4 text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-60";
export const ghostButtonClass =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm text-fg-muted transition hover:bg-bg-muted hover:text-fg disabled:opacity-60";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-fg-muted">{hint}</span>}
    </label>
  );
}

export function AdminPageHeader({ emoji, title, description }: { emoji: string; title: string; description: string }) {
  return (
    <header className="mb-8">
      <p className="text-4xl">{emoji}</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-1 text-fg-muted">{description}</p>
    </header>
  );
}

/** Seleciona uma imagem e envia ao Supabase Storage. */
export function ImageUpload({
  value,
  onChange,
  folder,
  className,
  label = "Enviar imagem",
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: string;
  className?: string;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handle(file: File) {
    setLoading(true);
    try {
      onChange(await uploadMedia(file, folder));
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("group relative overflow-hidden rounded-xl border border-dashed border-border bg-bg-muted", className)}>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
          e.target.value = "";
        }}
      />
      {value ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
            aria-label="Remover imagem"
          >
            <X className="size-3.5" />
          </button>
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-x-0 bottom-0 bg-black/50 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
            Trocar
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex size-full flex-col items-center justify-center gap-1 p-2 text-xs text-fg-muted hover:text-fg"
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {label}
        </button>
      )}
    </div>
  );
}
