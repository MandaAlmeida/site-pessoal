"use client";

import { Menu, Search } from "lucide-react";
import { useAdmin } from "./admin-context";

export function MobileBar() {
  const { setSidebarOpen, setSearchOpen } = useAdmin();
  return (
    <div className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-border bg-bg/90 px-2 backdrop-blur md:hidden">
      <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-md p-2 text-fg-muted" aria-label="Abrir menu">
        <Menu className="size-5" />
      </button>
      <button type="button" onClick={() => setSearchOpen(true)} className="rounded-md p-2 text-fg-muted" aria-label="Buscar">
        <Search className="size-5" />
      </button>
    </div>
  );
}
