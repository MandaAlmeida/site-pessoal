"use client";

import { useState } from "react";

const EMOJIS =
  "📝 ✍️ 📚 📖 📓 📒 🗒️ 📌 📎 💡 🧠 🎯 🚀 ⭐ 🔥 ✨ 💎 🏆 ✅ ⚡ 🛠️ ⚙️ 🧪 🔬 💻 🖥️ 📱 🧩 🗂️ 📦 🗺️ 🧭 🌱 🌳 🌊 ☀️ 🌙 ☕ 🍕 🎨 🎬 🎧 🎙️ 📷 🎓 💼 💰 📈 📊 🔒 🔑 🐛 🤖 👋 🙂 😄 🤔 🙌 ❤️ 💬 📣 🏃 🧘 🏠 🌍".split(
    " ",
  );

export function EmojiPicker({ onSelect, onClose }: { onSelect: (emoji: string | null) => void; onClose: () => void }) {
  const [custom, setCustom] = useState("");

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute top-full left-0 z-50 mt-2 w-72 rounded-xl border border-border bg-bg-elevated p-3 shadow-xl">
        <div className="mb-2 flex items-center justify-between text-xs text-fg-muted">
          <span>Escolha um ícone</span>
          <button type="button" onClick={() => onSelect(null)} className="hover:text-fg">
            Remover
          </button>
        </div>
        <div className="grid grid-cols-8 gap-0.5">
          {EMOJIS.map((e) => (
            <button key={e} type="button" onClick={() => onSelect(e)} className="rounded-md p-1 text-xl hover:bg-bg-muted">
              {e}
            </button>
          ))}
        </div>
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) onSelect(custom.trim());
          }}
        >
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Ou cole qualquer emoji…"
            maxLength={8}
            className="h-8 w-full rounded-md border border-border bg-bg px-2 text-sm outline-none focus:border-accent"
          />
        </form>
      </div>
    </>
  );
}
