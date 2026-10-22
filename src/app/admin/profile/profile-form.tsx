"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { updateProfile } from "@/app/admin/settings-actions";
import {
  buttonClass,
  Field,
  ghostButtonClass,
  ImageUpload,
  inputClass,
  textareaClass,
} from "@/components/admin/form";
import { SOCIAL_PLATFORMS } from "@/components/site/social-icons";
import type { Featured, SocialLink } from "@/lib/data/public";
import type { Profile } from "@/lib/supabase/database.types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [form, setForm] = useState({
    full_name: profile.full_name,
    greeting: profile.greeting,
    title: profile.title,
    headline: profile.headline,
    bio: profile.bio,
    about: profile.about,
    location: profile.location ?? "",
    avatar_url: profile.avatar_url,
    about_photo_url: profile.about_photo_url,
  });
  const [socials, setSocials] = useState<SocialLink[]>(
    Array.isArray(profile.socials) ? (profile.socials as SocialLink[]) : [],
  );
  const [featured, setFeatured] = useState<Featured>(
    (profile.featured as Featured | null) ?? { title: "", url: "" },
  );
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = await updateProfile({
        ...form,
        location: form.location || null,
        socials: socials.filter((s) => s.url.trim()),
        featured: featured.url.trim() ? featured : null,
      });
      setMessage(
        result.ok
          ? "Perfil salvo e site atualizado ✅"
          : `Erro: ${result.error}`,
      );
    });
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <section className="grid gap-6 sm:grid-cols-[160px_1fr]">
        <div className="space-y-2">
          <p className="text-sm font-medium">Foto do hero</p>
          <ImageUpload
            value={form.avatar_url}
            onChange={(url) => setForm((f) => ({ ...f, avatar_url: url }))}
            folder="profile"
            className="aspect-square"
          />
          <p className="pt-2 text-sm font-medium">Foto do “Sobre”</p>
          <ImageUpload
            value={form.about_photo_url}
            onChange={(url) => setForm((f) => ({ ...f, about_photo_url: url }))}
            folder="profile"
            className="aspect-[4/5]"
          />
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome completo">
              <input
                className={inputClass}
                value={form.full_name}
                onChange={set("full_name")}
                required
              />
            </Field>
            <Field label="Saudação" hint='Ex.: "Oi! Eu sou o"'>
              <input
                className={inputClass}
                value={form.greeting}
                onChange={set("greeting")}
              />
            </Field>
          </div>
          <Field
            label="Título / profissão"
            hint='Linha curta embaixo do nome. Ex.: "dev full stack 👩‍💻".'
          >
            <input
              className={inputClass}
              value={form.title}
              onChange={set("title")}
            />
          </Field>
          <Field
            label="Frase de destaque"
            hint='Aparece depois das empresas. Use **assim** para destacar. Ex.: "Hoje, estou em busca de **novos desafios**."'
          >
            <input
              className={inputClass}
              value={form.headline}
              onChange={set("headline")}
            />
          </Field>
          <Field
            label="Bio curta"
            hint="2–3 frases. Usada também como descrição do site (SEO)."
          >
            <textarea
              className={textareaClass}
              rows={3}
              value={form.bio}
              onChange={set("bio")}
            />
          </Field>
          <Field
            label="Texto do “Sobre mim”"
            hint="Deixe uma linha em branco entre parágrafos e use **assim** para destacar. Se vazio, usa a bio."
          >
            <textarea
              className={textareaClass}
              rows={6}
              value={form.about}
              onChange={set("about")}
            />
          </Field>
          <Field label="Localização">
            <input
              className={inputClass}
              value={form.location}
              onChange={set("location")}
              placeholder="São Paulo, Brasil"
            />
          </Field>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-medium">🔗 Redes sociais</h2>
        <div className="space-y-2">
          {socials.map((s, i) => (
            <div key={i} className="flex gap-2">
              <select
                value={s.platform}
                onChange={(e) =>
                  setSocials((list) =>
                    list.map((x, j) =>
                      j === i ? { ...x, platform: e.target.value } : x,
                    ),
                  )
                }
                className={`${inputClass} max-w-30 shrink-0 px-5`}
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                className={inputClass}
                value={s.url}
                placeholder="https://"
                onChange={(e) =>
                  setSocials((list) =>
                    list.map((x, j) =>
                      j === i ? { ...x, url: e.target.value } : x,
                    ),
                  )
                }
              />
              <button
                type="button"
                onClick={() =>
                  setSocials((list) => list.filter((_, j) => j !== i))
                }
                className={ghostButtonClass}
                aria-label="Remover"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setSocials((l) => [...l, { platform: "github", url: "" }])
            }
            className={ghostButtonClass}
          >
            <Plus className="size-4" /> Adicionar rede
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-1 font-medium">🔥 Destaque do hero</h2>
        <p className="mb-3 text-sm text-fg-muted">
          Seu vídeo ou conteúdo mais recente. Links do YouTube geram a miniatura
          sozinhos.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link">
            <input
              className={inputClass}
              value={featured.url}
              onChange={(e) =>
                setFeatured((f) => ({ ...f, url: e.target.value }))
              }
              placeholder="https://youtube.com/watch?v=…"
            />
          </Field>
          <Field label="Rótulo" hint='Ex.: "🎬 Último vídeo"'>
            <input
              className={inputClass}
              value={featured.label ?? ""}
              onChange={(e) =>
                setFeatured((f) => ({ ...f, label: e.target.value }))
              }
            />
          </Field>
          <Field label="Título">
            <input
              className={inputClass}
              value={featured.title}
              onChange={(e) =>
                setFeatured((f) => ({ ...f, title: e.target.value }))
              }
            />
          </Field>
          <Field label="Descrição">
            <input
              className={inputClass}
              value={featured.description ?? ""}
              onChange={(e) =>
                setFeatured((f) => ({ ...f, description: e.target.value }))
              }
            />
          </Field>
          <Field label="Miniatura (opcional)" className="sm:col-span-2">
            <ImageUpload
              value={featured.thumbnail_url ?? null}
              onChange={(url) =>
                setFeatured((f) => ({ ...f, thumbnail_url: url ?? undefined }))
              }
              folder="featured"
              className="aspect-video w-56"
            />
          </Field>
        </div>
      </section>

      <div className="sticky bottom-0 -mx-6 flex items-center gap-4 border-t border-border bg-bg/90 px-6 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Salvando…" : "Salvar perfil"}
        </button>
        {message && <p className="text-sm text-fg-muted">{message}</p>}
      </div>
    </form>
  );
}
