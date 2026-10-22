import { slugify } from "@/lib/utils";
import { isInline, type Block, type InlineContent, type TableCell } from "./types";

export function inlineToText(content: InlineContent[] | undefined): string {
  if (!content) return "";
  return content
    .map((node) => (node.type === "link" ? node.content.map((t) => t.text).join("") : node.text))
    .join("");
}

function cellToText(cell: TableCell) {
  return inlineToText(Array.isArray(cell) ? cell : cell.content);
}

/** Texto puro do documento, usado na busca e no tempo de leitura. */
export function blocksToPlainText(blocks: Block[]): string {
  const parts: string[] = [];

  const walk = (list: Block[]) => {
    for (const block of list) {
      if (isInline(block.content)) parts.push(inlineToText(block.content));
      else if (block.content?.type === "tableContent")
        for (const row of block.content.rows) parts.push(row.cells.map(cellToText).join(" "));
      if (typeof block.props?.caption === "string") parts.push(block.props.caption);
      if (block.children?.length) walk(block.children);
    }
  };

  walk(blocks);
  return parts.filter(Boolean).join("\n");
}

export function readingMinutes(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export type Heading = { id: string; text: string; level: number };

/**
 * Gera ids estáveis para os títulos (usados como âncoras e no índice).
 * O renderer usa o mesmo mapa para garantir que batam.
 */
export function extractHeadings(blocks: Block[]): Heading[] {
  const used = new Map<string, number>();
  const headings: Heading[] = [];

  const walk = (list: Block[]) => {
    for (const block of list) {
      if (block.type === "heading" && isInline(block.content)) {
        const text = inlineToText(block.content).trim();
        if (text) {
          const base = slugify(text) || "secao";
          const count = used.get(base) ?? 0;
          used.set(base, count + 1);
          headings.push({
            id: count ? `${base}-${count}` : base,
            text,
            level: Number(block.props.level ?? 1),
          });
        }
      }
      if (block.children?.length) walk(block.children);
    }
  };

  walk(blocks);
  return headings;
}

/** Mapa blockId -> âncora, para o renderer. */
export function headingIdMap(blocks: Block[]) {
  const headings = extractHeadings(blocks);
  const map = new Map<string, string>();
  let i = 0;

  const walk = (list: Block[]) => {
    for (const block of list) {
      if (block.type === "heading" && isInline(block.content) && inlineToText(block.content).trim()) {
        map.set(block.id, headings[i++].id);
      }
      if (block.children?.length) walk(block.children);
    }
  };

  walk(blocks);
  return map;
}
