import Image from "next/image";
import { Reveal } from "@/components/site/reveal";
import { EmptyState } from "@/components/site/section";
import { type Company, groupByCompany } from "@/lib/companies";
import type { Experience } from "@/lib/supabase/database.types";
import { formatMonthRange } from "@/lib/utils";

/** Período total na empresa: do primeiro início ao último fim (ou "atual"). */
function companyPeriod(roles: Experience[]) {
  const start = roles.map((r) => r.start_date).sort()[0];
  const end = roles.some((r) => !r.end_date) ? null : roles.map((r) => r.end_date!).sort().at(-1)!;
  return formatMonthRange(start, end);
}

function CompanyName({ company }: { company: Company }) {
  // Cor da marca da empresa; sem ela, a cor do texto.
  const style = company.brand_color ? { color: company.brand_color } : undefined;
  const content = (
    <>
      {company.logo_url ? (
        // unoptimized: a logo pode ser uma URL colada de qualquer site (sem domínio liberado no next.config).
        <Image src={company.logo_url} alt="" width={24} height={24} unoptimized className="size-6 rounded-sm object-contain" />
      ) : (
        <span className="flex size-6 items-center justify-center rounded-sm bg-current text-xs font-bold" aria-hidden>
          <span className="text-bg">{company.name[0]}</span>
        </span>
      )}
      {company.name}
    </>
  );
  const className = "inline-flex items-center gap-2 text-xl font-bold tracking-wide";
  return company.company_url ? (
    <a href={company.company_url} target="_blank" rel="noopener noreferrer" className={`${className} hover:opacity-80`} style={style}>
      {content}
    </a>
  ) : (
    <span className={className} style={style}>
      {content}
    </span>
  );
}

export function ExperienceTimeline({ items }: { items: Experience[] }) {
  if (!items.length) return <EmptyState>Experiências em breve 💼</EmptyState>;

  const groups = groupByCompany(items);

  return (
    <ol>
      {groups.map((group, i) => {
        const photos = group.roles.flatMap((r) => r.photos);
        const isLast = i === groups.length - 1;

        return (
          <Reveal
            as="li"
            key={group.name}
            delay={i * 60}
            className="relative grid gap-x-20 pl-8 md:grid-cols-[13rem_1fr] md:pl-0"
          >
            {/* Linha (no meio do espaço entre as colunas) e marcador da timeline */}
            <span aria-hidden className="absolute top-3 bottom-0 left-0 w-px bg-border md:left-62" />
            <span aria-hidden className="absolute top-2 -left-1.25 size-2.75 rounded-full bg-marker md:left-60.75" />

            <div className="mb-6 md:mb-0 md:text-right">
              <CompanyName company={group} />
              <p className="mt-1.5 text-sm tracking-wider text-fg-muted">{companyPeriod(group.roles)}</p>
            </div>

            <div className={isLast ? "" : "pb-20"}>
              {photos.length > 0 && (
                <div className="no-scrollbar mb-10 flex snap-x gap-4 overflow-x-auto">
                  {photos.map((src) => (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative h-60 w-44 shrink-0 snap-start overflow-hidden rounded-2xl bg-bg-muted first:w-80"
                    >
                      <Image src={src} alt={`Foto em ${group.name}`} fill sizes="320px" className="object-cover transition hover:scale-105" />
                    </a>
                  ))}
                </div>
              )}

              <div className="space-y-12">
                {group.roles.map((exp) => (
                  <div key={exp.id}>
                    <h3 className="text-lg font-bold tracking-wide">
                      {exp.role}
                      {exp.location && <span className="font-normal text-fg-muted"> · {exp.location}</span>}
                    </h3>
                    <p className="mt-0.5 text-sm tracking-wider text-fg-muted">{formatMonthRange(exp.start_date, exp.end_date)}</p>

                    {exp.description && <p className="mt-4 leading-relaxed text-fg-muted">{exp.description}</p>}

                    {exp.achievements.length > 0 && (
                      <ul className="mt-5 space-y-4">
                        {exp.achievements.map((a, j) => (
                          <li key={j} className="flex gap-3 leading-[1.9] text-fg-muted">
                            <span aria-hidden className="mt-[0.55em] shrink-0 text-[0.6rem] text-marker">
                              ▶
                            </span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        );
      })}
    </ol>
  );
}
