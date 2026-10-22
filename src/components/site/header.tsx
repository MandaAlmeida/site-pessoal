import Link from "next/link";
import { Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "/#artigos", label: "artigos" },
  { href: "/#roadmap", label: "roadmap" },
  { href: "/#sobre", label: "sobre" },
  { href: "/#experiencia", label: "experiência" },
  { href: "/journal", label: "journal" },
];

/** Logo com o primeiro e o último nome empilhados. */
function Wordmark({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.toLowerCase() ?? "início";
  const last = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : null;

  return (
    <Link href="/" aria-label="Início" className="flex flex-col font-display leading-none tracking-tight text-fg">
      <span className={last ? "text-base font-semibold" : "text-2xl font-bold"}>{first}</span>
      {last && <span className="-mt-1 pl-2 text-3xl font-bold">{last}</span>}
    </Link>
  );
}

export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
        <Wordmark name={name} />

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-1.5 text-sm text-fg-muted transition hover:text-accent">
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <details className="group relative">
            <summary
              aria-label="Abrir menu"
              className="inline-flex size-9 cursor-pointer list-none items-center justify-center rounded-full text-fg-muted hover:bg-bg-muted [&::-webkit-details-marker]:hidden"
            >
              <Menu className="size-4" />
            </summary>
            <nav className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-bg-elevated p-2 shadow-lg">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="block rounded-xl px-3 py-2 text-sm text-fg-muted hover:bg-bg-muted hover:text-fg">
                  {item.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
