import { getProfile, searchJournal } from "@/lib/data/public";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const [profile, { items }] = await Promise.all([getProfile(), searchJournal({ page: 1 })]);
  const title = profile?.full_name || "Journal";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(title)}</title>
    <link>${siteUrl("/journal")}</link>
    <description>${escape(profile?.bio || "Artigos e resumos")}</description>
    <language>pt-BR</language>
${items
  .map(
    (p) => `    <item>
      <title>${escape(p.title)}</title>
      <link>${siteUrl(`/journal/${p.slug}`)}</link>
      <guid>${siteUrl(`/journal/${p.slug}`)}</guid>
      ${p.published_at ? `<pubDate>${new Date(p.published_at).toUTCString()}</pubDate>` : ""}
      ${p.subtitle ? `<description>${escape(p.subtitle)}</description>` : ""}
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
