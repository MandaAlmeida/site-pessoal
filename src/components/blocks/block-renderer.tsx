import { Fragment } from "react";
import { codeToHtml } from "shiki";
import { headingIdMap, inlineToText } from "@/lib/blocks/text";
import { isInline, type Block, type InlineContent, type StyledText, type TableCell } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";
import { youtubeId } from "@/lib/youtube";

// Renderiza o JSON do BlockNote como HTML semântico, no servidor.
// Nada do editor é enviado ao navegador do leitor.

type Ctx = { headingIds: Map<string, string> };

function colorClasses(props: Record<string, unknown>) {
  const text = props.textColor as string | undefined;
  const bg = props.backgroundColor as string | undefined;
  const align = props.textAlignment as string | undefined;
  return cn(
    text && text !== "default" && `bn-color-${text}`,
    bg && bg !== "default" && `bn-bg-${bg} rounded px-1`,
    align === "center" && "text-center",
    align === "right" && "text-right",
    align === "justify" && "text-justify",
  );
}

function Text({ node }: { node: StyledText }) {
  const s = node.styles ?? {};
  const lines = node.text.split("\n");
  let el: React.ReactNode = lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
  if (s.code) el = <code>{el}</code>;
  if (s.bold) el = <strong>{el}</strong>;
  if (s.italic) el = <em>{el}</em>;
  if (s.underline) el = <u>{el}</u>;
  if (s.strike) el = <s>{el}</s>;
  if ((s.textColor && s.textColor !== "default") || (s.backgroundColor && s.backgroundColor !== "default"))
    el = <span className={colorClasses(s)}>{el}</span>;
  return el;
}

function Inline({ content }: { content?: InlineContent[] }) {
  if (!content?.length) return null;
  return content.map((node, i) =>
    node.type === "link" ? (
      <a key={i} href={node.href} {...(/^https?:/.test(node.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {node.content.map((t, j) => (
          <Text key={j} node={t} />
        ))}
      </a>
    ) : (
      <Text key={i} node={node} />
    ),
  );
}

async function Code({ block }: { block: Block }) {
  const code = isInline(block.content) ? inlineToText(block.content) : "";
  const lang = String(block.props.language || "text");
  const themes = { light: "github-light", dark: "github-dark" } as const;
  let html: string;
  try {
    html = await codeToHtml(code, { lang, themes });
  } catch {
    html = await codeToHtml(code, { lang: "text", themes });
  }
  return <div className="not-prose my-6" dangerouslySetInnerHTML={{ __html: html }} />;
}

function cellContent(cell: TableCell) {
  return Array.isArray(cell) ? cell : cell.content;
}

function Table({ block }: { block: Block }) {
  if (!block.content || isInline(block.content)) return null;
  const { rows, headerRows = 0 } = block.content;
  return (
    <div className="my-6 overflow-x-auto">
      <table>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.cells.map((cell, c) => {
                const Cell = r < headerRows ? "th" : "td";
                return (
                  <Cell key={c}>
                    <Inline content={cellContent(cell)} />
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Children({ blocks, ctx }: { blocks: Block[]; ctx: Ctx }) {
  if (!blocks?.length) return null;
  return (
    <div className="ml-6">
      <BlockList blocks={blocks} ctx={ctx} />
    </div>
  );
}

function SingleBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const p = block.props ?? {};
  const inline = isInline(block.content) ? block.content : undefined;
  const classes = colorClasses(p);

  switch (block.type) {
    case "paragraph":
      if (!inline?.length) return block.children?.length ? <Children blocks={block.children} ctx={ctx} /> : null;
      return (
        <>
          <p className={classes}>
            <Inline content={inline} />
          </p>
          <Children blocks={block.children} ctx={ctx} />
        </>
      );

    case "heading": {
      const level = Math.min(Number(p.level ?? 1), 3);
      const Tag = (["h2", "h3", "h4"] as const)[level - 1];
      const heading = (
        <Tag id={ctx.headingIds.get(block.id)} className={classes}>
          <Inline content={inline} />
        </Tag>
      );
      if (p.isToggleable)
        return (
          <details>
            <summary className="cursor-pointer [&>*]:inline">{heading}</summary>
            <Children blocks={block.children} ctx={ctx} />
          </details>
        );
      return (
        <>
          {heading}
          <Children blocks={block.children} ctx={ctx} />
        </>
      );
    }

    case "toggleListItem":
      return (
        <details className="my-2 rounded-lg [&[open]>summary]:mb-2">
          <summary className={cn("cursor-pointer font-medium", classes)}>
            <Inline content={inline} />
          </summary>
          <div className="ml-5">
            <BlockList blocks={block.children} ctx={ctx} />
          </div>
        </details>
      );

    case "quote":
      return (
        <blockquote className={classes}>
          <p>
            <Inline content={inline} />
          </p>
          <BlockList blocks={block.children} ctx={ctx} />
        </blockquote>
      );

    case "codeBlock":
      return <Code block={block} />;

    case "table":
      return <Table block={block} />;

    case "image": {
      const url = p.url as string;
      if (!url) return null;
      const width = Number(p.previewWidth) || undefined;
      return (
        <figure className={cn("my-8", p.textAlignment === "center" && "flex flex-col items-center")}>
          {/* eslint-disable-next-line @next/next/no-img-element -- dimensões desconhecidas, vindas do editor */}
          <img src={url} alt={(p.caption as string) || (p.name as string) || ""} loading="lazy" style={{ width }} className="rounded-xl" />
          {p.caption ? <figcaption>{p.caption as string}</figcaption> : null}
        </figure>
      );
    }

    case "video":
      return p.url ? (
        <figure className="my-8">
          <video src={p.url as string} controls className="w-full rounded-xl" />
          {p.caption ? <figcaption>{p.caption as string}</figcaption> : null}
        </figure>
      ) : null;

    case "audio":
      return p.url ? <audio src={p.url as string} controls className="my-6 w-full" /> : null;

    case "file":
      return p.url ? (
        <p>
          📎 <a href={p.url as string}>{(p.name as string) || "Baixar arquivo"}</a>
        </p>
      ) : null;

    case "divider":
      return <hr />;

    case "callout":
      return (
        <div className={cn("not-prose my-6 flex gap-3 rounded-xl border border-border bg-bg-muted px-4 py-3.5 leading-relaxed", classes)}>
          <span className="text-xl leading-7">{(p.emoji as string) || "💡"}</span>
          <div className="min-w-0 flex-1 [&_a]:text-accent [&_a]:underline">
            <Inline content={inline} />
            {block.children?.length ? (
              <div className="prose prose-neutral article mt-2 max-w-none">
                <BlockList blocks={block.children} ctx={ctx} />
              </div>
            ) : null}
          </div>
        </div>
      );

    case "youtube": {
      const id = youtubeId(String(p.url ?? ""));
      if (!id) return null;
      return (
        <div className="not-prose my-8 aspect-video overflow-hidden rounded-xl bg-bg-muted">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title="Vídeo do YouTube"
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="size-full"
          />
        </div>
      );
    }

    default:
      return inline?.length ? (
        <p>
          <Inline content={inline} />
        </p>
      ) : null;
  }
}

function ListItem({ block, ctx }: { block: Block; ctx: Ctx }) {
  const inline = isInline(block.content) ? block.content : undefined;
  if (block.type === "checkListItem") {
    const checked = Boolean(block.props.checked);
    return (
      <li className="flex items-start gap-2.5 pl-0">
        <input type="checkbox" checked={checked} readOnly disabled className="mt-[0.45em] size-4 accent-[var(--accent)]" />
        <div className={cn(checked && "text-fg-muted line-through")}>
          <Inline content={inline} />
          <BlockList blocks={block.children} ctx={ctx} />
        </div>
      </li>
    );
  }
  return (
    <li className={colorClasses(block.props)}>
      <Inline content={inline} />
      <BlockList blocks={block.children} ctx={ctx} />
    </li>
  );
}

const LIST_TYPES = ["bulletListItem", "numberedListItem", "checkListItem"];

function BlockList({ blocks, ctx }: { blocks: Block[]; ctx: Ctx }) {
  if (!blocks?.length) return null;

  // Agrupa itens de lista consecutivos do mesmo tipo em <ul>/<ol>.
  const groups: Block[][] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (last && LIST_TYPES.includes(block.type) && last[0].type === block.type) last.push(block);
    else groups.push([block]);
  }

  return groups.map((group) => {
    const head = group[0];
    if (head.type === "bulletListItem" || head.type === "checkListItem") {
      return (
        <ul key={head.id} className={head.type === "checkListItem" ? "list-none pl-0" : undefined}>
          {group.map((b) => (
            <ListItem key={b.id} block={b} ctx={ctx} />
          ))}
        </ul>
      );
    }
    if (head.type === "numberedListItem") {
      return (
        <ol key={head.id} start={Number(head.props.start) || undefined}>
          {group.map((b) => (
            <ListItem key={b.id} block={b} ctx={ctx} />
          ))}
        </ol>
      );
    }
    return <SingleBlock key={head.id} block={head} ctx={ctx} />;
  });
}

export function BlockRenderer({ blocks, className }: { blocks: Block[]; className?: string }) {
  const ctx: Ctx = { headingIds: headingIdMap(blocks) };
  return (
    <div className={cn("article prose prose-neutral prose-lg max-w-none prose-img:my-0 prose-a:underline-offset-2", className)}>
      <BlockList blocks={blocks} ctx={ctx} />
    </div>
  );
}
