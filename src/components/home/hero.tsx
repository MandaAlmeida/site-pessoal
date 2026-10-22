import Image from "next/image";
import { Highlight } from "@/components/site/highlight";
import { EditLink } from "@/components/site/owner";
import { Reveal } from "@/components/site/reveal";
import { SocialInline } from "@/components/site/social-icons";
import { Typewriter } from "@/components/site/typewriter";
import { type Company, groupByCompany } from "@/lib/companies";
import type { PublicProfile } from "@/lib/data/public";
import type { Experience } from "@/lib/supabase/database.types";
import { youtubeId } from "@/lib/youtube";

function CompanyChip({ company }: { company: Company }) {
  // Cor da marca da empresa; sem ela, a cor de destaque do site.
  const style = company.brand_color ? { color: company.brand_color } : undefined;
  const content = (
    <>
      {company.logo_url ? (
        // unoptimized: a logo pode ser uma URL colada de qualquer site (sem domínio liberado no next.config).
        <Image src={company.logo_url} alt="" width={22} height={22} unoptimized className="size-[1.1em] rounded-sm object-contain" />
      ) : (
        <span
          className="flex size-[1.15em] items-center justify-center rounded-sm bg-current text-[0.65em] font-bold"
          aria-hidden
        >
          <span className="text-bg">{company.name[0]}</span>
        </span>
      )}
      <span>{company.name}</span>
    </>
  );
  const className = "inline-flex items-center gap-1.5 align-baseline text-accent";

  return company.company_url ? (
    <a href={company.company_url} target="_blank" rel="noopener noreferrer" className={`${className} hover:underline`} style={style}>
      {content}
    </a>
  ) : (
    <span className={className} style={style}>
      {content}
    </span>
  );
}

/** "Já trabalhei na DataSide e hoje crio projetos freelancer." */
function CareerSentence({ experiences }: { experiences: Experience[] }) {
  const companies = groupByCompany(experiences);
  const chips = (list: Company[]) => joinWithCommas(list.map((c) => <CompanyChip key={c.name} company={c} />));
  const past = companies.filter((c) => !c.current).slice(0, 3);
  const currentJobs = companies.filter((c) => c.current && !c.freelance);
  const freelancing = companies.some((c) => c.current && c.freelance);

  const today: React.ReactNode[] = [];
  if (currentJobs.length) today.push(<span key="job">estou na {chips(currentJobs)}</span>);
  if (freelancing) today.push(<span key="freela">crio projetos freelancer</span>);
  if (!past.length && !today.length) return null;

  return (
    <p>
      {past.length > 0 && <>Já trabalhei na {chips(past)}</>}
      {past.length > 0 && today.length > 0 && " e "}
      {today.length > 0 && (
        <>
          {past.length ? "hoje " : "Hoje "}
          {joinWithCommas(today)}
        </>
      )}
      .
    </p>
  );
}

function joinWithCommas(nodes: React.ReactNode[]) {
  return nodes.flatMap((node, i) => {
    if (i === 0) return [node];
    return [i === nodes.length - 1 ? " e " : ", ", node];
  });
}

function FeaturedCard({ featured }: { featured: NonNullable<PublicProfile["featured"]> }) {
  const ytId = youtubeId(featured.url);
  const thumb = featured.thumbnail_url || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);

  return (
    <a
      href={featured.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative mx-auto block aspect-video w-full max-w-xl overflow-hidden rounded-2xl bg-bg-muted shadow-[0_18px_50px_-20px_rgb(0_0_0/0.45)] transition hover:-translate-y-1"
    >
      {thumb && <Image src={thumb} alt="" fill sizes="(min-width: 768px) 576px, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />}
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-medium text-neutral-800 backdrop-blur">
        {ytId ? (
          <>
            <span className="flex h-4 w-6 items-center justify-center rounded bg-red-600">
              <span className="ml-0.5 border-y-4 border-l-[6px] border-y-transparent border-l-white" />
            </span>
            YouTube
          </>
        ) : (
          featured.label || "Destaque"
        )}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-5 text-left text-white">
        <p className="line-clamp-2 text-base font-semibold leading-snug uppercase sm:text-lg">{featured.title}</p>
        {featured.description && <p className="mt-1 line-clamp-1 text-sm text-white/80">{featured.description}</p>}
      </div>
    </a>
  );
}

export function Hero({ profile, experiences }: { profile: PublicProfile; experiences: Experience[] }) {
  const parts = profile.full_name.trim().split(/\s+/);
  const displayName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : parts[0];
  const hasFeatured = Boolean(profile.featured?.url);

  return (
    <section className="mx-auto grid md:min-h-[min(calc(100svh-5rem),52rem)] max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16">
      <Reveal className="text-center">
        <div className="relative mx-auto aspect-4/5 w-full max-w-[22rem] overflow-hidden rounded-3xl bg-bg-muted shadow-[0_24px_60px_-28px_rgb(0_0_0/0.45)]">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={`Foto de ${profile.full_name}`}
              fill
              priority
              sizes="(min-width: 768px) 352px, 90vw"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-7xl">🙂</div>
          )}
        </div>
        <p className="mt-8 text-fg-muted">{profile.greeting || "Oi! Eu sou"}</p>
        <h1 className="mt-1 text-3xl tracking-wide sm:text-4xl">
          {/* key: se o nome mudar, a digitação recomeça do zero */}
          <Typewriter key={displayName} text={`${displayName} :)`} />
        </h1>
        {profile.title && <p className="mt-3 text-fg-muted">{profile.title}</p>}
      </Reveal>

      <Reveal delay={120} className="space-y-8 text-center text-lg leading-relaxed">
        <CareerSentence experiences={experiences} />

        {profile.headline && (
          <p className="mx-auto max-w-xl">
            <Highlight text={profile.headline} strong />
          </p>
        )}

        {hasFeatured && <FeaturedCard featured={profile.featured!} />}

        {profile.socials.length > 0 && (
          <p className="text-base text-fg-muted">
            {hasFeatured ? "E também no " : "Me encontre no "}
            <SocialInline links={profile.socials} />
          </p>
        )}

        <EditLink href="/admin/profile" label="Editar perfil" />

      </Reveal>
    </section>
  );
}
