import { About } from "@/components/home/about";
import { ExperienceTimeline } from "@/components/home/experience-timeline";
import { Hero } from "@/components/home/hero";
import { Roadmap } from "@/components/home/roadmap";
import { ArticleCard } from "@/components/site/cards";
import { Carousel } from "@/components/site/carousel";
import { EditLink, NewPageButton } from "@/components/site/owner";
import { EmptyState, Section } from "@/components/site/section";
import { getExperiences, getLatest, getProfile, getRoadmap } from "@/lib/data/public";

// ISR: regenera a cada hora e, sob demanda, quando algo é salvo no /admin.
export const revalidate = 3600;

export default async function HomePage() {
  const [profile, experiences, articles, summaries, roadmap] = await Promise.all([
    getProfile(),
    getExperiences(),
    getLatest("article", 9),
    getLatest("summary", 9),
    getRoadmap(),
  ]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <p className="text-5xl">🚧</p>
        <h1 className="mt-4 text-2xl font-bold">Site em construção</h1>
        <p className="mt-2 text-fg-muted">Faça login em /admin para configurar seu perfil.</p>
      </div>
    );
  }

  return (
    <>
      <Hero profile={profile} experiences={experiences} />

      <Section
        id="artigos"
        title="Artigos"
        description="Compartilhando o que aprendi"
        actions={
          <>
            <NewPageButton type="article" label="Novo artigo" />
            <NewPageButton type="summary" label="Novo resumo" />
          </>
        }
      >
        {articles.length ? (
          <Carousel link={{ href: "/journal?type=article", label: "ver todos os artigos" }}>
            {articles.map((page) => (
              <ArticleCard key={page.id} page={page} />
            ))}
          </Carousel>
        ) : (
          <EmptyState>Os primeiros artigos estão a caminho ✨</EmptyState>
        )}
      </Section>

      {summaries.length > 0 && (
        <Section
          id="resumos"
          title="Resumos"
          description="Anotações de livros, cursos e aulas que me ajudaram."
          actions={<NewPageButton type="summary" label="Novo resumo" />}
        >
          <Carousel link={{ href: "/journal?type=summary", label: "ver todos os resumos" }}>
            {summaries.map((page) => (
              <ArticleCard key={page.id} page={page} />
            ))}
          </Carousel>
        </Section>
      )}

      <Section
        id="roadmap"
        title="Meu roadmap de estudos"
        description="Minha trilha de dev full stack, do zero ao nível pleno."
        actions={<EditLink href="/admin/roadmap" label="Editar roadmap" />}
      >
        <Roadmap items={roadmap} />
      </Section>

      <Section id="sobre" title="Sobre mim" align="left" actions={<EditLink href="/admin/profile" label="Editar perfil" />}>
        <About profile={profile} />
      </Section>

      <Section
        id="experiencia"
        title="Minha experiência"
        align="left"
        actions={<EditLink href="/admin/experiences" label="Editar experiências" />}
      >
        <ExperienceTimeline items={experiences} />
      </Section>
    </>
  );
}
