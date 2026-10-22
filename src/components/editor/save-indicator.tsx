import { AlertCircle, Check, Loader2 } from "lucide-react";
import type { SaveState } from "./use-autosave";

export function SaveIndicator({ state, error }: { state: SaveState; error: string | null }) {
  if (state === "error")
    return (
      <span className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400" title={error ?? undefined}>
        <AlertCircle className="size-3.5" /> {error ?? "Erro ao salvar"}
      </span>
    );
  if (state === "saving" || state === "unsaved")
    return (
      <span className="flex items-center gap-1.5 text-xs text-fg-muted" aria-live="polite">
        <Loader2 className="size-3.5 animate-spin" /> Salvando…
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-xs text-fg-muted" aria-live="polite">
      <Check className="size-3.5" /> Salvo
    </span>
  );
}
