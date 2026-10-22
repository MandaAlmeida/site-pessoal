"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Briefcase, ExternalLink, Files, LogOut, Map, Search, UserRound, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";
import { PageTree } from "./page-tree";

const LINKS = [
  { href: "/admin/pages", label: "Páginas", icon: Files },
  { href: "/admin/profile", label: "Perfil", icon: UserRound },
  { href: "/admin/experiences", label: "Experiências", icon: Briefcase },
  { href: "/admin/roadmap", label: "Roadmap", icon: Map },
];

export function Sidebar({ name }: { name: string }) {
  const pathname = usePathname();
  const { setSearchOpen, sidebarOpen, setSidebarOpen } = useAdmin();

  // Fecha a gaveta no mobile ao navegar.
  useEffect(() => setSidebarOpen(false), [pathname, setSidebarOpen]);

  return (
    <>
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-bg-muted/60 backdrop-blur-xl transition-transform md:sticky md:top-0 md:h-dvh md:translate-x-0 md:bg-bg-muted/40",
          sidebarOpen ? "translate-x-0 bg-bg" : "-translate-x-full",
        )}
      >
        <div className="flex h-12 items-center justify-between px-3">
          <Link href="/" className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <span className="flex size-6 items-center justify-center rounded-md bg-accent text-xs font-bold text-white">
              {name[0]?.toUpperCase() ?? "✦"}
            </span>
            <span className="truncate">{name || "Meu espaço"}</span>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="rounded p-1 text-fg-muted md:hidden" aria-label="Fechar menu">
            <X className="size-4" />
          </button>
        </div>

        <div className="px-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-fg-muted transition hover:bg-bg-muted hover:text-fg"
          >
            <Search className="size-4" />
            Buscar
            <kbd className="ml-auto rounded border border-border bg-bg-elevated px-1.5 font-sans text-[10px]">⌘K</kbd>
          </button>
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex h-8 items-center gap-2 rounded-md px-2 text-sm transition",
                pathname === href ? "bg-bg-muted font-medium text-fg" : "text-fg-muted hover:bg-bg-muted hover:text-fg",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </div>

        <div className="mt-5 flex-1 overflow-y-auto px-2 pb-4">
          <PageTree />
        </div>

        <div className="flex items-center gap-1 border-t border-border p-2">
          <Link
            href="/"
            className="flex h-8 flex-1 items-center gap-2 rounded-md px-2 text-sm text-fg-muted hover:bg-bg-muted hover:text-fg"
          >
            <ExternalLink className="size-4" /> Voltar ao site
          </Link>
          <ThemeToggle className="size-8" />
          <form action="/auth/signout" method="post">
            <button type="submit" className="flex size-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-muted hover:text-fg" aria-label="Sair" title="Sair">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
