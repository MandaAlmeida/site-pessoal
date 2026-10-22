export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** "Meu Título Ção!" -> "meu-titulo-cao" */
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: string | null | undefined) {
  return value ? dateFormatter.format(new Date(value)) : "";
}

/** Período de uma experiência: "mar. de 2023 — atual" */
export function formatPeriod(start: string, end: string | null) {
  return `${monthFormatter.format(new Date(start))} — ${end ? monthFormatter.format(new Date(end)) : "atual"}`;
}

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

function shortMonth(value: string) {
  const d = new Date(value);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Período compacto do site: "MAR 2025 - SET 2025" ou "MAR 2025 - ATUAL" */
export function formatMonthRange(start: string, end: string | null) {
  return `${shortMonth(start)} - ${end ? shortMonth(end) : "ATUAL"}`;
}

export function siteUrl(path = "") {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}

export const PAGE_TYPE_LABEL = {
  article: "Artigo",
  summary: "Resumo",
  note: "Nota privada",
} as const;

export const ROADMAP_STATUS_LABEL = {
  studying: "Estudando",
  done: "Concluído",
  next: "Próximo",
} as const;
