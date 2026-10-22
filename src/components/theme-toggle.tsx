"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Alternar tema claro/escuro"
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full text-fg-muted transition hover:bg-bg-muted hover:text-fg",
        className,
      )}
    >
      {/* Os dois ícones existem no HTML; o CSS escolhe — evita flash na hidratação */}
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
    </button>
  );
}
