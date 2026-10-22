import type { Experience } from "@/lib/supabase/database.types";

export type Company = {
  name: string;
  roles: Experience[];
  logo_url: string | null;
  brand_color: string | null;
  company_url: string | null;
  /** Algum cargo sem data de fim. */
  current: boolean;
  /** "Freelancer"/"Autônoma": no hero vira "hoje crio projetos freelancer". */
  freelance: boolean;
};

/**
 * Junta os cargos da mesma empresa, na ordem em que ela aparece primeiro.
 * Logo, cor e site vêm do primeiro cargo que tiver cada um preenchido.
 */
export function groupByCompany(items: Experience[]): Company[] {
  const groups = new Map<string, Experience[]>();
  for (const exp of items) groups.set(exp.company, [...(groups.get(exp.company) ?? []), exp]);

  return [...groups].map(([name, roles]) => ({
    name,
    roles,
    logo_url: roles.find((r) => r.logo_url)?.logo_url ?? null,
    brand_color: roles.find((r) => r.brand_color)?.brand_color ?? null,
    company_url: roles.find((r) => r.company_url)?.company_url ?? null,
    current: roles.some((r) => !r.end_date),
    freelance: /freela|aut[ôo]nom/i.test(name),
  }));
}
