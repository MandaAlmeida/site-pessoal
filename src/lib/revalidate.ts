import "server-only";
import { revalidatePath } from "next/cache";

/** Invalida as páginas públicas (ISR) afetadas por uma página do journal. */
export function revalidateJournal(...slugs: Array<string | null | undefined>) {
  revalidatePath("/");
  revalidatePath("/journal");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
  for (const slug of new Set(slugs)) if (slug) revalidatePath(`/journal/${slug}`);
}

/** Perfil, experiências e roadmap aparecem na home e no layout. */
export function revalidateHome() {
  revalidatePath("/", "layout");
}
