"use client";

import { useEffect, useState, useTransition } from "react";
import { History, Loader2, X } from "lucide-react";
import { listVersions, restoreVersion, saveVersionNow } from "@/app/admin/actions";
import type { Json } from "@/lib/supabase/database.types";

type Version = Awaited<ReturnType<typeof listVersions>>[number];

const fmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" });

export function VersionsPanel({
  pageId,
  beforeRestore,
  onRestored,
  onClose,
}: {
  pageId: string;
  beforeRestore: () => Promise<void>;
  onRestored: (content: Json) => void;
  onClose: () => void;
}) {
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    listVersions(pageId).then(setVersions);
  }, [pageId]);

  return (
    <>
      <div className="fixed inset-0 z-70 bg-black/20" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-71 flex w-full max-w-sm flex-col border-l border-border bg-bg-elevated shadow-2xl">
        <div className="flex h-12 items-center justify-between border-b border-border px-4">
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <History className="size-4" /> Histórico de versões
          </h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-fg-muted hover:bg-bg-muted" aria-label="Fechar">
            <X className="size-4" />
          </button>
        </div>

        <div className="border-b border-border p-3">
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await beforeRestore();
                await saveVersionNow(pageId);
                setVersions(await listVersions(pageId));
              })
            }
            className="w-full rounded-lg border border-border px-3 py-2 text-sm hover:bg-bg-muted disabled:opacity-60"
          >
            Salvar versão agora
          </button>
          <p className="mt-2 text-xs text-fg-muted">Versões automáticas são criadas a cada 10 minutos de edição (máx. 50).</p>
        </div>

        <ul className="flex-1 overflow-y-auto p-2">
          {versions === null && (
            <li className="flex justify-center p-6">
              <Loader2 className="size-5 animate-spin text-fg-muted" />
            </li>
          )}
          {versions?.length === 0 && <li className="p-6 text-center text-sm text-fg-muted">Nenhuma versão salva ainda.</li>}
          {versions?.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 hover:bg-bg-muted">
              <div className="min-w-0">
                <p className="text-sm">{fmt.format(new Date(v.created_at))}</p>
                <p className="truncate text-xs text-fg-muted">{v.title || "Sem título"}</p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (!confirm("Restaurar esta versão? O conteúdo atual será guardado no histórico.")) return;
                  start(async () => {
                    await beforeRestore();
                    const content = await restoreVersion(v.id);
                    onRestored(content);
                    onClose();
                  });
                }}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-accent hover:bg-accent-soft disabled:opacity-60"
              >
                Restaurar
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
