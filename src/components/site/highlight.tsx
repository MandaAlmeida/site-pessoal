import { cn } from "@/lib/utils";

/**
 * Texto com destaques: "Sou **otimista**" deixa "otimista" na cor de destaque.
 * Usado no hero e no "Sobre mim", onde o texto vem do perfil.
 */
export function Highlight({ text, strong = false }: { text: string; strong?: boolean }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <span key={i} className={cn("text-accent", strong && "font-bold")}>
        {part.slice(2, -2)}
      </span>
    ) : (
      part
    ),
  );
}
