import Image from "next/image";
import { Highlight } from "@/components/site/highlight";
import { Reveal } from "@/components/site/reveal";
import type { PublicProfile } from "@/lib/data/public";

export function About({ profile }: { profile: PublicProfile }) {
  const photo = profile.about_photo_url || profile.avatar_url;
  const paragraphs = (profile.about || profile.bio).split(/\n{2,}/).filter(Boolean);

  return (
    <div className="grid items-start gap-12 md:grid-cols-[1fr_22rem]">
      <Reveal className="space-y-8 text-lg leading-[2.1]">
        {paragraphs.map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            <Highlight text={p} />
          </p>
        ))}
        {profile.location && <p className="text-base text-fg-muted">📍 {profile.location}</p>}
      </Reveal>
      <Reveal delay={100}>
        <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-bg-muted shadow-[0_18px_50px_-24px_rgb(0_0_0/0.45)]">
          {photo ? (
            <Image src={photo} alt={`Foto de ${profile.full_name}`} fill sizes="(min-width: 768px) 352px, 100vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">📸</div>
          )}
        </div>
      </Reveal>
    </div>
  );
}
