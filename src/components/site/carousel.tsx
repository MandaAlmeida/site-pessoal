"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Faixa horizontal com rolagem por snap, link "ver todos" à esquerda e setas à direita. */
export function Carousel({
  children,
  link,
  itemClassName = "w-[85%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]",
}: {
  children: React.ReactNode[];
  link?: { href: string; label: string };
  itemClassName?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.9, behavior: "smooth" });
  const arrow =
    "flex size-12 items-center justify-center rounded-full border border-border text-fg-muted transition hover:border-fg-muted hover:text-fg disabled:pointer-events-none disabled:opacity-40";

  return (
    <div>
      <div ref={track} className="no-scrollbar -mx-2 flex snap-x snap-mandatory gap-6 overflow-x-auto px-2 pt-1 pb-4">
        {children.map((child, i) => (
          <div key={i} className={cn("shrink-0 snap-start", itemClassName)}>
            {child}
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        {link ? (
          <Link href={link.href} className="link-accent group inline-flex items-center gap-2">
            {link.label}
            <span aria-hidden className="no-underline transition group-hover:translate-x-1">
              ⟶
            </span>
          </Link>
        ) : (
          <span />
        )}
        {!(edges.start && edges.end) && (
          <div className="flex gap-3">
            <button type="button" aria-label="Anterior" onClick={() => scroll(-1)} disabled={edges.start} className={arrow}>
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Próximo" onClick={() => scroll(1)} disabled={edges.end} className={arrow}>
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
