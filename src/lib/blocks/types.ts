// Formato JSON dos blocos do BlockNote, como salvo em pages.content.
// Tipagem propositalmente frouxa: o renderer público não depende do editor.

export type TextStyles = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
  textColor?: string;
  backgroundColor?: string;
};

export type StyledText = { type: "text"; text: string; styles?: TextStyles };
export type LinkContent = { type: "link"; href: string; content: StyledText[] };
export type InlineContent = StyledText | LinkContent;

export type TableCell =
  | InlineContent[]
  | { type: "tableCell"; content: InlineContent[]; props?: Record<string, unknown> };

export type TableContent = {
  type: "tableContent";
  headerRows?: number;
  rows: { cells: TableCell[] }[];
};

export type Block = {
  id: string;
  type: string;
  props: Record<string, unknown>;
  content?: InlineContent[] | TableContent;
  children: Block[];
};

export function isInline(content: Block["content"]): content is InlineContent[] {
  return Array.isArray(content);
}

export function asBlocks(value: unknown): Block[] {
  return Array.isArray(value) ? (value as Block[]) : [];
}
