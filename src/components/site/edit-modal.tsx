"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Maximize2, X } from "lucide-react";

const InModalContext = createContext(false);

/** Dentro do modal, barras no topo reservam espaço à direita para os botões ⤢ e ✕. */
export function useInModal() {
  return useContext(InModalContext);
}

/**
 * Modal das telas de edição (/admin/...) aberto por cima do site.
 * Fecha com o X, Esc ou clique no fundo — voltando no histórico, como manda
 * o padrão de rotas interceptadas do Next.js.
 */
export function EditModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Esc enquanto digita (campos, editor de blocos) não fecha o modal.
      const el = document.activeElement as HTMLElement | null;
      const typing = el?.matches("input, textarea, select, [contenteditable='true']");
      if (e.key === "Escape" && !e.defaultPrevented && !typing) router.back();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [router]);

  return (
    <div className="fixed inset-0 z-60 flex items-end justify-center font-sans tracking-normal sm:items-center sm:p-6">
      <div aria-hidden className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => router.back()} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-border bg-bg shadow-2xl sm:h-[90dvh] sm:rounded-3xl"
      >
        <div className="absolute top-2 right-3 z-30 flex items-center gap-1">
          {/* Navegação completa: abre a mesma tela fora do modal */}
          <a
            href={pathname}
            title="Abrir em tela cheia"
            aria-label="Abrir em tela cheia"
            className="flex size-8 items-center justify-center rounded-full text-fg-muted transition hover:bg-bg-muted hover:text-fg"
          >
            <Maximize2 className="size-4" />
          </a>
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Fechar"
            className="flex size-8 items-center justify-center rounded-full text-fg-muted transition hover:bg-bg-muted hover:text-fg"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <InModalContext.Provider value={true}>{children}</InModalContext.Provider>
        </div>
      </div>
    </div>
  );
}
