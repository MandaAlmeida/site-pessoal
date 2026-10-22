import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/**
 * Seção da home. "center" é o título centralizado com subtítulo (Artigos, Roadmap);
 * "left" é o título alinhado à esquerda com dois-pontos (Sobre mim:, Minha experiência:).
 */
export function Section({
  id,
  title,
  description,
  align = "center",
  actions,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  /** Botões do modo edição (editar/criar), mostrados abaixo do título. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-28 sm:px-6">
      <Reveal className={cn("mb-12", align === "center" && "text-center")}>
        <h2 className="text-2xl font-bold tracking-wide sm:text-3xl">
          {title}
          {align === "left" && ":"}
        </h2>
        {description && <p className={cn("mt-3 text-lg text-fg-muted", align === "center" && "mx-auto max-w-2xl")}>{description}</p>}
        {actions && (
          <div className={cn("mt-4 flex flex-wrap gap-2 empty:hidden", align === "center" && "justify-center")}>{actions}</div>
        )}
      </Reveal>
      {children}
    </section>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-fg-muted">
      {children}
    </p>
  );
}
