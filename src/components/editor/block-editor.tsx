"use client";

import { BlockNoteSchema, defaultBlockSpecs, filterSuggestionItems, insertOrUpdateBlockForSlashMenu } from "@blocknote/core";
import { createCodeBlockSpec } from "@blocknote/core";
import { pt } from "@blocknote/core/locales";
import { codeBlockOptions, syntaxHighlighter } from "@blocknote/code-block";
import { BlockNoteView } from "@blocknote/mantine";
import {
  getDefaultReactSlashMenuItems,
  SuggestionMenuController,
  useCreateBlockNote,
  type DefaultReactSuggestionItem,
} from "@blocknote/react";
import { Lightbulb, MonitorPlay } from "lucide-react";
import { useTheme } from "next-themes";
import { uploadMedia } from "@/lib/upload";
import { Callout, YouTube } from "./custom-blocks";
import "@blocknote/mantine/style.css";

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    codeBlock: createCodeBlockSpec(codeBlockOptions),
    callout: Callout(),
    youtube: YouTube(),
  },
});

type Editor = typeof schema.BlockNoteEditor;
export type EditorBlocks = Editor["document"];

/** Insere `item` logo após o último item do grupo de `anchorKey`, para manter o agrupamento do menu. */
function insertNear(items: DefaultReactSuggestionItem[], anchorKey: string, item: DefaultReactSuggestionItem) {
  const group = items.find((i) => (i as { key?: string }).key === anchorKey)?.group;
  const lastIndex = items.findLastIndex((i) => i.group === group);
  const copy = [...items];
  copy.splice(lastIndex + 1, 0, { ...item, group });
  return copy;
}

function slashMenuItems(editor: Editor): DefaultReactSuggestionItem[] {
  let items = getDefaultReactSlashMenuItems(editor);
  items = insertNear(items, "quote", {
    title: "Callout",
    subtext: "Destaque um trecho com emoji",
    aliases: ["callout", "destaque", "aviso", "nota"],
    icon: <Lightbulb size={18} />,
    onItemClick: () => insertOrUpdateBlockForSlashMenu(editor, { type: "callout" }),
  });
  items = insertNear(items, "image", {
    title: "YouTube",
    subtext: "Incorpore um vídeo do YouTube",
    aliases: ["youtube", "video", "embed"],
    icon: <MonitorPlay size={18} />,
    onItemClick: () => insertOrUpdateBlockForSlashMenu(editor, { type: "youtube" }),
  });
  return items;
}

export default function BlockEditor({
  pageId,
  initialContent,
  onChange,
}: {
  pageId: string;
  initialContent: unknown;
  onChange: (blocks: EditorBlocks) => void;
}) {
  const { resolvedTheme } = useTheme();

  const editor = useCreateBlockNote({
    schema,
    dictionary: pt,
    extensions: [syntaxHighlighter],
    initialContent: Array.isArray(initialContent) && initialContent.length ? (initialContent as EditorBlocks) : undefined,
    uploadFile: (file) => uploadMedia(file, `pages/${pageId}`),
  });

  return (
    <BlockNoteView
      editor={editor}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      slashMenu={false}
      onChange={() => onChange(editor.document)}
      className="notion-editor"
    >
      <SuggestionMenuController
        triggerCharacter="/"
        getItems={async (query) => filterSuggestionItems(slashMenuItems(editor), query)}
      />
    </BlockNoteView>
  );
}
