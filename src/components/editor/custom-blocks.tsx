"use client";

import { createReactBlockSpec } from "@blocknote/react";
import { useState } from "react";
import { youtubeId } from "@/lib/youtube";

const CALLOUT_EMOJIS = ["💡", "⚠️", "📌", "✅", "❗", "🔥", "🧠", "📝"];

/** Callout: bloco com emoji e fundo destacado. Clique no emoji para trocar. */
export const Callout = createReactBlockSpec(
  {
    type: "callout",
    propSchema: {
      emoji: { default: "💡" },
    },
    content: "inline",
  },
  {
    render: ({ block, editor, contentRef }) => (
      <div className="my-1 flex w-full gap-3 rounded-lg border border-border bg-bg-muted px-4 py-3">
        <button
          type="button"
          contentEditable={false}
          title="Trocar emoji"
          className="h-6 shrink-0 text-xl leading-6 select-none"
          onClick={() => {
            const i = CALLOUT_EMOJIS.indexOf(block.props.emoji);
            editor.updateBlock(block, { props: { emoji: CALLOUT_EMOJIS[(i + 1) % CALLOUT_EMOJIS.length] } });
          }}
        >
          {block.props.emoji}
        </button>
        <div ref={contentRef} className="min-w-0 flex-1" />
      </div>
    ),
  },
);

/** Embed de vídeo do YouTube a partir de um link. */
export const YouTube = createReactBlockSpec(
  {
    type: "youtube",
    propSchema: {
      url: { default: "" },
    },
    content: "none",
  },
  {
    render: function Render({ block, editor }) {
      const [value, setValue] = useState(block.props.url);
      const id = youtubeId(block.props.url);

      if (!id) {
        return (
          <form
            contentEditable={false}
            className="flex w-full gap-2 rounded-lg border border-dashed border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (youtubeId(value)) editor.updateBlock(block, { props: { url: value.trim() } });
            }}
          >
            <span className="text-lg">▶️</span>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Cole o link do vídeo do YouTube e tecle Enter"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <button type="submit" className="rounded-md bg-fg px-3 py-1 text-xs font-medium text-bg">
              Inserir
            </button>
          </form>
        );
      }

      return (
        <div contentEditable={false} className="group relative aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title="Vídeo do YouTube"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="size-full"
          />
          <button
            type="button"
            onClick={() => editor.updateBlock(block, { props: { url: "" } })}
            className="absolute top-2 right-2 rounded-md bg-black/70 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100"
          >
            Trocar vídeo
          </button>
        </div>
      );
    },
  },
);
