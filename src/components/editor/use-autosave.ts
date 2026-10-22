"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { savePage, type PagePatch, type SaveResult } from "@/app/admin/actions";

export type SaveState = "saved" | "saving" | "unsaved" | "error";

/**
 * Junta alterações em um único patch e salva após `delay` ms sem mudanças.
 * Garante uma requisição por vez, na ordem.
 */
export function useAutosave(pageId: string, onSaved?: (result: Extract<SaveResult, { ok: true }>) => void) {
  const pending = useRef<PagePatch>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inFlight = useRef<Promise<void> | null>(null);
  const onSavedRef = useRef(onSaved);
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onSavedRef.current = onSaved;
  });

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    while (inFlight.current) await inFlight.current;

    const patch = pending.current;
    if (!Object.keys(patch).length) return;
    pending.current = {};
    setState("saving");

    inFlight.current = (async () => {
      const result: SaveResult = await savePage(pageId, patch).catch((e: Error) => ({ ok: false, error: e.message }) as const);
      if (result.ok) {
        setError(null);
        setState(Object.keys(pending.current).length ? "unsaved" : "saved");
        onSavedRef.current?.(result);
      } else {
        // Recoloca o que falhou na fila, exceto slug/status (que causaram o erro).
        const retry = { ...patch };
        delete retry.slug;
        delete retry.status;
        pending.current = { ...retry, ...pending.current };
        setError(result.error);
        setState("error");
      }
    })();

    await inFlight.current;
    inFlight.current = null;
  }, [pageId]);

  const queue = useCallback(
    (patch: PagePatch, delay = 800) => {
      pending.current = { ...pending.current, ...patch };
      setState("unsaved");
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, delay);
    },
    [flush],
  );

  // Avisa antes de fechar a aba com alterações pendentes e salva ao sair da página.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length || inFlight.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      void flush();
    };
  }, [flush]);

  return { state, error, queue, flush };
}
